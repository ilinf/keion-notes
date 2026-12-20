import { useEffect, useRef, useState } from 'react'
import {
  Disc3, ListMusic, Music, Pause, Play, Plus, Repeat, Repeat1,
  RotateCcw, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX, X,
} from 'lucide-react'
import { image } from '../images'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const total = Math.floor(seconds)
  const mins = String(Math.floor(total / 60)).padStart(2, '0')
  const secs = String(total % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

const MODE_LABELS = {
  loop: '列表循环',
  one: '单曲循环',
  shuffle: '随机播放',
}

function ModeIcon({ mode, size = 16 }) {
  if (mode === 'one') return <Repeat1 size={size} />
  if (mode === 'shuffle') return <Shuffle size={size} />
  return <Repeat size={size} />
}

function VolumeIcon({ volume, muted, size = 15 }) {
  if (muted || volume === 0) return <VolumeX size={size} />
  if (volume < 0.5) return <Volume1 size={size} />
  return <Volume2 size={size} />
}

export function MusicFileInput({ player }) {
  return (
    <input
      ref={player.fileInputRef}
      type="file"
      accept="audio/*,.mp3,.flac,.wav,.ogg,.m4a,.aac,.opus"
      multiple
      hidden
      onChange={(event) => {
        if (event.target.files?.length) {
          player.importFiles(event.target.files)
          event.target.value = ''
        }
      }}
    />
  )
}

export function MusicPanel({ theme, player, panelRef }) {
  const [showList, setShowList] = useState(true)
  const [dragging, setDragging] = useState(false)
  const {
    tracks, currentTrack, playing, currentTime, duration,
    volume, muted, mode, errorMsg, openFilePicker, togglePlay,
    selectTrack, prevTrack, nextTrack, seek, setVolume, toggleMute,
    cycleMode, importFiles, removeTrack, restoreDemos, canRestoreDemos,
  } = player

  const coverSrc = image(currentTrack?.cover || `avatar-${theme.id}`)
  const sceneSrc = image(`scene-${theme.id}`)
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const volumePct = (muted ? 0 : volume) * 100
  const shortName = theme.name.split(' ').at(-1)

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer?.files?.length) {
      importFiles(event.dataTransfer.files)
    }
  }

  return (
    <section
      ref={panelRef}
      className={`panel side-panel music-panel${dragging ? ' is-dragging' : ''}`}
      aria-label="拾音唱片机"
      onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
      }}
      onDrop={handleDrop}
    >
      <div className="flex items-center justify-between">
        <h2 className="panel-title"><Disc3 />拾音唱片机</h2>
        <button
          type="button"
          className="text-action music-import-btn"
          onClick={openFilePicker}
          title="从电脑或手机导入本地音频文件（也可直接拖入面板）"
        >
          <Plus size={14} />导入音乐
        </button>
      </div>

      <div className="music-stage" data-playing={playing}>
        <img className="music-stage-scene" src={sceneSrc} alt="" draggable="false" aria-hidden="true" />
        <div className="music-stage-mist" aria-hidden="true" />

        <div className="music-turntable" aria-hidden="true">
          <div className="music-disc" data-playing={playing}>
            <img src={coverSrc} alt="" draggable="false" />
            <span className="music-disc-core" />
          </div>
          <svg className="music-tonearm" data-playing={playing} viewBox="0 0 28 42" fill="none">
            <circle cx="20" cy="7" r="4.5" fill="#fffaf3" stroke="color-mix(in srgb, var(--primary) 75%, #d6b28e)" strokeWidth="1.8" />
            <path d="M20 7 L16 25 L8 34" stroke="#fff7ec" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="4.5" y="32" width="6" height="4.5" rx="1.5" transform="rotate(-32 4.5 32)" fill="color-mix(in srgb, var(--primary) 80%, #8f6e56)" />
          </svg>
        </div>

        <div className="music-meta">
          <div className="music-status-row">
            <span className="music-pill">
              <span className="music-eq" data-playing={playing} aria-hidden="true">
                <i /><i /><i />
              </span>
              {playing ? 'PLAYING' : `${shortName} · 待命`}
            </span>
          </div>
          <div className="music-track-title truncate" title={currentTrack?.title || '暂未选择音乐'}>
            {currentTrack ? currentTrack.title : '暂未导入音乐'}
          </div>
          <div className="music-track-artist truncate" title={currentTrack?.artist || ''}>
            {currentTrack ? currentTrack.artist : '点击右上角导入或拖入音频 ♪'}
          </div>
        </div>

        <div className="music-stage-notes" aria-hidden="true">
          <span>♪</span>
          <span>♫</span>
        </div>
      </div>

      <div className="music-progress-wrap">
        <div className="music-progress-track">
          <div className="music-wave" data-playing={playing} aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ '--h': `${[22, 42, 72, 95, 58, 84, 38, 66, 92, 48, 76, 32, 60, 44, 28, 36, 22, 16][i]}%`, '--d': `${(i % 6) * 0.12}s` }} />
            ))}
          </div>
          <input
            type="range"
            className="music-range music-range-progress"
            aria-label="播放进度"
            min={0}
            max={duration > 0 ? duration : 100}
            step={0.1}
            disabled={!currentTrack || duration <= 0}
            value={duration > 0 ? Math.min(currentTime, duration) : 0}
            style={{ '--pct': `${progressPct}%` }}
            onChange={(event) => seek(Number(event.target.value))}
          />
          <span className="music-star-thumb" style={{ left: `${progressPct}%` }} aria-hidden="true" />
        </div>
        <div className="music-time-row">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="music-controls">
        <button
          type="button"
          className="music-ctrl-btn"
          onClick={cycleMode}
          title={`播放模式：${MODE_LABELS[mode]}`}
          aria-label={`切换播放模式，当前为${MODE_LABELS[mode]}`}
        >
          <ModeIcon mode={mode} size={16} />
        </button>
        <button
          type="button"
          className="music-ctrl-btn"
          onClick={prevTrack}
          disabled={!tracks.length}
          title="上一首"
          aria-label="上一首"
        >
          <SkipBack size={18} />
        </button>
        <button
          type="button"
          className="music-play-btn"
          onClick={togglePlay}
          title={currentTrack ? (playing ? '暂停' : '播放') : '导入并播放音乐'}
          aria-label={currentTrack ? (playing ? '暂停' : '播放') : '导入并播放音乐'}
        >
          {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="translate-x-[1px]" />}
        </button>
        <button
          type="button"
          className="music-ctrl-btn"
          onClick={nextTrack}
          disabled={!tracks.length}
          title="下一首"
          aria-label="下一首"
        >
          <SkipForward size={18} />
        </button>
        <button
          type="button"
          className="music-ctrl-btn"
          aria-pressed={showList}
          onClick={() => setShowList((v) => !v)}
          title={showList ? '收起歌单' : '展开歌单'}
          aria-label={showList ? '收起歌单' : '展开歌单'}
        >
          <ListMusic size={17} />
        </button>
      </div>

      <div className="music-volume-row">
        <button
          type="button"
          className="music-volume-btn"
          onClick={toggleMute}
          title={muted ? '取消静音' : '静音'}
          aria-label={muted ? '取消静音' : '静音'}
        >
          <VolumeIcon volume={volume} muted={muted} />
        </button>
        <input
          type="range"
          className="music-range flex-1"
          aria-label="音量大小"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          style={{ '--pct': `${volumePct}%` }}
          onChange={(event) => setVolume(Number(event.target.value))}
        />
        <span className="w-8 text-right">{Math.round(volumePct)}%</span>
      </div>

      {errorMsg && <div className="music-error" role="alert">{errorMsg}</div>}

      {showList && (
        <div className="music-playlist">
          <div className="flex items-center justify-between mb-2 text-xs muted">
            <span>选曲列表（{tracks.length}）</span>
            {canRestoreDemos && (
              <button type="button" className="text-action text-xs" onClick={restoreDemos}>
                <RotateCcw size={12} />恢复示例曲
              </button>
            )}
          </div>
          {tracks.length > 0 ? (
            <ul className="music-playlist-list" aria-label="播放列表">
              {tracks.map((track, idx) => {
                const active = currentTrack?.id === track.id
                return (
                  <li key={track.id} className="music-playlist-item" data-active={active}>
                    <button
                      type="button"
                      className="music-item-select"
                      onClick={() => selectTrack(track.id)}
                      title={`${track.title} · ${track.artist}`}
                    >
                      <span className="music-item-index">
                        {active ? (
                          <span className="music-eq" data-playing={playing} aria-hidden="true">
                            <i /><i /><i />
                          </span>
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span className="truncate flex-1">{track.title}</span>
                      {track.isLocal && <span className="music-tag">本地</span>}
                      {track.isDemo && <span className="music-tag">示例</span>}
                    </button>
                    {(track.isLocal || track.isDemo) && (
                      <button
                        type="button"
                        className="music-remove-btn"
                        aria-label={`移除 ${track.title}`}
                        title="从列表移除"
                        onClick={() => removeTrack(track.id)}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="music-empty">
              <p className="mb-2">歌单还是空的哦～导入喜欢的曲子边听边逛吧 ♪</p>
              <button type="button" className="text-action justify-center" onClick={openFilePicker}>
                <Plus size={14} />选择本地音频文件
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export function MusicOrb({ theme, player, hidden }) {
  const [touchOpen, setTouchOpen] = useState(false)
  const orbRef = useRef(null)
  const { currentTrack, tracks, playing, currentTime, duration, prevTrack, nextTrack, togglePlay, openFilePicker } = player

  useEffect(() => {
    if (hidden) setTouchOpen(false)
  }, [hidden])

  useEffect(() => {
    if (!touchOpen) return undefined
    const onOutside = (event) => {
      if (!orbRef.current?.contains(event.target)) setTouchOpen(false)
    }
    window.addEventListener('pointerdown', onOutside)
    return () => window.removeEventListener('pointerdown', onOutside)
  }, [touchOpen])

  const coverSrc = image(currentTrack?.cover || `avatar-${theme.id}`)
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const ratio = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0
  const dashOffset = circumference * (1 - ratio)

  function handleOrbClick(event) {
    // 触屏设备先点击展开控制胶囊；鼠标端悬停已自动展开，点击球体可直接播放/暂停
    if (event.nativeEvent?.pointerType === 'touch' && !touchOpen) {
      setTouchOpen(true)
      return
    }
    togglePlay()
  }

  return (
    <div
      ref={orbRef}
      role="region"
      inert={hidden || undefined}
      className="music-orb"
      aria-label="悬浮音乐控制器"
      data-hidden={hidden}
      data-playing={playing}
      data-expanded={touchOpen}
    >
      <div className="music-orb-drawer">
        <div className="music-orb-info">
          <div className="music-orb-kicker">
            <Music size={10} />
            <span>{playing ? 'PLAYING' : 'MUSIC BOX'}</span>
          </div>
          <div className="music-orb-title" title={currentTrack?.title || '点击导入音乐'}>
            {currentTrack ? currentTrack.title : '点击导入音乐'}
          </div>
        </div>

        <div className="music-orb-actions">
          <button
            type="button"
            className="music-orb-btn"
            onClick={prevTrack}
            disabled={!tracks.length}
            title="上一首"
            aria-label="上一首"
          >
            <SkipBack size={16} />
          </button>
          <button
            type="button"
            className="music-orb-play"
            onClick={currentTrack ? togglePlay : openFilePicker}
            title={currentTrack ? (playing ? '暂停' : '播放') : '导入音乐'}
            aria-label={currentTrack ? (playing ? '暂停' : '播放') : '导入音乐'}
          >
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-[1px]" />}
          </button>
          <button
            type="button"
            className="music-orb-btn"
            onClick={nextTrack}
            disabled={!tracks.length}
            title="下一首"
            aria-label="下一首"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      <button
        type="button"
        className="music-orb-core"
        onClick={handleOrbClick}
        aria-label={currentTrack ? `音乐球：${currentTrack.title}（${playing ? '正在播放' : '已暂停'}）` : '音乐球：点击导入音乐'}
        title={currentTrack ? `${currentTrack.title}` : '导入本地音乐'}
      >
        <svg className="music-orb-ring" viewBox="0 0 54 54" fill="none" aria-hidden="true">
          <circle cx="27" cy="27" r={radius} strokeWidth="2.4" />
          <circle
            cx="27"
            cy="27"
            r={radius}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span className="music-orb-avatar" data-playing={playing}>
          <img src={coverSrc} alt="" draggable="false" />
        </span>
        <span className="music-orb-badge" aria-hidden="true">
          {playing ? <Music size={10} /> : <Play size={9} fill="currentColor" className="translate-x-[0.5px]" />}
        </span>
      </button>

      <div className="music-orb-notes" aria-hidden="true">
        <span>♪</span>
        <span>♫</span>
      </div>
    </div>
  )
}
