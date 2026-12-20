import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { audioSrc, getDemoTracks, MUSIC_TRACKS } from '../data/music'

const DB_NAME = 'keion_music_db'
const STORE_NAME = 'tracks'
const AUDIO_EXT = /\.(mp3|flac|wav|ogg|m4a|aac|opus|webm)$/i

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`keion:${key}`)
    return raw != null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(`keion:${key}`, JSON.stringify(value))
  } catch { /* 隐私浏览模式下忽略存储错误 */ }
}

function openMusicDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = window.indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function loadSavedFiles() {
  try {
    const db = await openMusicDb()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).getAll()
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
        resolve(list)
      }
      req.onerror = () => reject(req.error)
    })
  } catch {
    return []
  }
}

async function saveTrackRecord(record) {
  try {
    const db = await openMusicDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(record)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch { /* IndexedDB 不可用时降级为当前会话内存播放 */ }
}

async function removeTrackRecord(id) {
  try {
    const db = await openMusicDb()
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch { /* 忽略删除异常 */ }
}

function parseFileMeta(fileName) {
  const base = String(fileName || '未命名音乐').replace(/\.[^/.]+$/, '').trim()
  const sepIndex = base.indexOf(' - ')
  if (sepIndex > 0) {
    return {
      artist: base.slice(0, sepIndex).trim(),
      title: base.slice(sepIndex + 3).trim() || base,
    }
  }
  return { title: base || '未命名音乐', artist: '本地导入' }
}

export function useMusicPlayer() {
  const audioRef = useRef(null)
  const fileInputRef = useRef(null)
  const wantPlayRef = useRef(false)
  const objectUrlsRef = useRef(new Set())

  const [importedTracks, setImportedTracks] = useState([])
  const [hiddenDemoIds, setHiddenDemoIds] = useState(() => readStorage('music-hidden-demos', []))
  const [currentId, setCurrentId] = useState(() => readStorage('music-current-id', ''))
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(() => {
    const saved = Number(readStorage('music-volume', 0.75))
    return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.75
  })
  const [muted, setMuted] = useState(false)
  const [mode, setModeState] = useState(() => {
    const saved = readStorage('music-mode', 'loop')
    return ['loop', 'one', 'shuffle'].includes(saved) ? saved : 'loop'
  })
  const [errorMsg, setErrorMsg] = useState('')

  const configuredTracks = useMemo(
    () => MUSIC_TRACKS.map((item, idx) => ({
      id: item.id || `repo-${idx}`,
      title: item.title || `曲目 ${idx + 1}`,
      artist: item.artist || '站内歌单',
      src: audioSrc(item.src),
      cover: item.cover || '',
      isLocal: false,
      isDemo: false,
    })),
    []
  )

  const demoTracks = useMemo(() => {
    if (configuredTracks.length > 0) return []
    return getDemoTracks().filter((item) => !hiddenDemoIds.includes(item.id))
  }, [configuredTracks.length, hiddenDemoIds])

  const tracks = useMemo(
    () => [...configuredTracks, ...demoTracks, ...importedTracks],
    [configuredTracks, demoTracks, importedTracks]
  )

  const currentIndex = useMemo(() => {
    if (!tracks.length) return -1
    const found = tracks.findIndex((t) => t.id === currentId)
    return found >= 0 ? found : 0
  }, [tracks, currentId])

  const currentTrack = currentIndex >= 0 ? tracks[currentIndex] : null

  // 初始化单例 Audio 实例，挂载在全局 Hook，切换 Hash 页面绝不销毁
  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    audioRef.current = audio
    const urls = objectUrlsRef.current

    let cancelled = false
    loadSavedFiles().then((records) => {
      if (cancelled || !records.length) return
      const loaded = records
        .filter((rec) => rec?.file instanceof Blob)
        .map((rec) => {
          const url = URL.createObjectURL(rec.file)
          urls.add(url)
          return {
            id: rec.id,
            title: rec.title,
            artist: rec.artist || '本地导入',
            src: url,
            cover: '',
            isLocal: true,
            isDemo: false,
          }
        })
      if (loaded.length) setImportedTracks(loaded)
    })

    return () => {
      cancelled = true
      audio.pause()
      audio.removeAttribute('src')
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  // 持久化偏好
  useEffect(() => {
    if (currentTrack?.id) writeStorage('music-current-id', currentTrack.id)
  }, [currentTrack?.id])

  useEffect(() => {
    writeStorage('music-volume', volume)
    if (audioRef.current) audioRef.current.volume = muted ? 0 : volume
  }, [volume, muted])

  useEffect(() => {
    writeStorage('music-mode', mode)
  }, [mode])

  useEffect(() => {
    writeStorage('music-hidden-demos', hiddenDemoIds)
  }, [hiddenDemoIds])

  const stepTrack = useCallback((direction = 1, autoPlay = true) => {
    if (!tracks.length) return
    const audio = audioRef.current
    if (tracks.length === 1) {
      if (audio) {
        audio.currentTime = 0
        if (autoPlay) {
          wantPlayRef.current = true
          audio.play().catch(() => setPlaying(false))
        }
      }
      return
    }
    let nextIdx
    if (mode === 'shuffle') {
      const candidates = tracks.map((_, i) => i).filter((i) => i !== currentIndex)
      nextIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0
    } else {
      nextIdx = (currentIndex + direction + tracks.length) % tracks.length
    }
    wantPlayRef.current = autoPlay
    setErrorMsg('')
    setCurrentId(tracks[nextIdx].id)
  }, [tracks, currentIndex, mode])

  const prevTrack = useCallback(() => stepTrack(-1, true), [stepTrack])
  const nextTrack = useCallback(() => stepTrack(1, true), [stepTrack])

  // 绑定 Audio 事件监听
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined

    const onPlay = () => { setPlaying(true); setErrorMsg('') }
    const onPause = () => setPlaying(false)
    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0)
    const onLoadedMetadata = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onDurationChange = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onError = () => {
      setPlaying(false)
      wantPlayRef.current = false
      if (currentTrack) setErrorMsg(`无法加载音频：${currentTrack.title}`)
    }
    const onEnded = () => {
      if (mode === 'one' || tracks.length === 1) {
        audio.currentTime = 0
        audio.play().catch(() => setPlaying(false))
      } else {
        stepTrack(1, true)
      }
    }

    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('durationchange', onDurationChange)
    audio.addEventListener('error', onError)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('durationchange', onDurationChange)
      audio.removeEventListener('error', onError)
      audio.removeEventListener('ended', onEnded)
    }
  }, [currentTrack, mode, tracks.length, stepTrack])

  // 当选中曲目变化时，仅在曲目 ID 真正变更时切换音频源，避免导入/删除其他曲目打断当前播放
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!currentTrack) {
      audio.pause()
      audio.removeAttribute('src')
      delete audio.dataset.trackId
      setPlaying(false)
      setCurrentTime(0)
      setDuration(0)
      return
    }
    if (audio.dataset.trackId === currentTrack.id) return

    audio.dataset.trackId = currentTrack.id
    audio.src = currentTrack.src
    audio.volume = muted ? 0 : volume
    setCurrentTime(0)
    setDuration(0)

    if (wantPlayRef.current) {
      audio.play().catch(() => {
        wantPlayRef.current = false
        setPlaying(false)
      })
    }
  }, [currentTrack, muted, volume])

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!currentTrack) {
      openFilePicker()
      return
    }
    if (!audio) return
    if (audio.paused) {
      wantPlayRef.current = true
      setErrorMsg('')
      audio.play().catch(() => {
        wantPlayRef.current = false
        setPlaying(false)
      })
    } else {
      wantPlayRef.current = false
      audio.pause()
    }
  }, [currentTrack, openFilePicker])

  const selectTrack = useCallback((id) => {
    const audio = audioRef.current
    if (!id) return
    setErrorMsg('')
    if (currentTrack?.id === id && audio) {
      togglePlay()
      return
    }
    wantPlayRef.current = true
    setCurrentId(id)
  }, [currentTrack?.id, togglePlay])

  const seek = useCallback((nextTime) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(nextTime)) return
    const clamped = Math.max(0, Math.min(duration || 0, nextTime))
    audio.currentTime = clamped
    setCurrentTime(clamped)
  }, [duration])

  const setVolume = useCallback((val) => {
    const next = Math.max(0, Math.min(1, Number(val)))
    setVolumeState(next)
    if (next > 0 && muted) setMuted(false)
  }, [muted])

  const toggleMute = useCallback(() => setMuted((m) => !m), [])

  const cycleMode = useCallback(() => {
    setModeState((prev) => (prev === 'loop' ? 'one' : prev === 'one' ? 'shuffle' : 'loop'))
  }, [])

  const importFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList || []).filter(
      (file) => file && (file.type.startsWith('audio/') || AUDIO_EXT.test(file.name))
    )
    if (!files.length) {
      setErrorMsg('请选择有效的音频文件（支持 MP3 / FLAC / WAV / OGG / M4A）')
      return
    }
    setErrorMsg('')
    const now = Date.now()
    const created = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const id = `local-${now}-${i}-${Math.random().toString(36).slice(2, 7)}`
      const { title, artist } = parseFileMeta(file.name)
      const url = URL.createObjectURL(file)
      objectUrlsRef.current.add(url)
      await saveTrackRecord({ id, title, artist, file, createdAt: now + i })
      created.push({
        id,
        title,
        artist,
        src: url,
        cover: '',
        isLocal: true,
        isDemo: false,
      })
    }

    setImportedTracks((prev) => [...prev, ...created])
    wantPlayRef.current = true
    setCurrentId(created[0].id)
  }, [])

  const removeTrack = useCallback((id) => {
    const target = tracks.find((t) => t.id === id)
    if (!target) return

    if (currentTrack?.id === id) {
      const remaining = tracks.filter((t) => t.id !== id)
      if (remaining.length > 0) {
        const nextIdx = Math.min(currentIndex, remaining.length - 1)
        wantPlayRef.current = playing
        setCurrentId(remaining[nextIdx].id)
      } else {
        wantPlayRef.current = false
        setCurrentId('')
      }
    }

    if (target.isDemo) {
      setHiddenDemoIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    } else if (target.isLocal) {
      if (target.src) {
        URL.revokeObjectURL(target.src)
        objectUrlsRef.current.delete(target.src)
      }
      setImportedTracks((prev) => prev.filter((t) => t.id !== id))
      removeTrackRecord(id)
    }
  }, [tracks, currentTrack?.id, currentIndex, playing])

  const restoreDemos = useCallback(() => {
    setHiddenDemoIds([])
    setErrorMsg('')
  }, [])

  // 同步系统媒体快捷键（键盘上一曲 / 下一曲 / 播放暂停）
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
      })
      navigator.mediaSession.setActionHandler('play', togglePlay)
      navigator.mediaSession.setActionHandler('pause', togglePlay)
      navigator.mediaSession.setActionHandler('previoustrack', prevTrack)
      navigator.mediaSession.setActionHandler('nexttrack', nextTrack)
    } catch { /* 部分浏览器不支持完整 MediaSession 操作 */ }
  }, [currentTrack, togglePlay, prevTrack, nextTrack])

  return {
    tracks,
    currentTrack,
    currentIndex,
    playing,
    currentTime,
    duration,
    volume,
    muted,
    mode,
    errorMsg,
    fileInputRef,
    openFilePicker,
    togglePlay,
    selectTrack,
    prevTrack,
    nextTrack,
    seek,
    setVolume,
    toggleMute,
    cycleMode,
    importFiles,
    removeTrack,
    restoreDemos,
    canRestoreDemos: configuredTracks.length === 0 && hiddenDemoIds.length > 0,
  }
}
