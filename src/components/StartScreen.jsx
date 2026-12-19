import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Maximize, Minimize, Play, Volume2, VolumeX } from 'lucide-react'
import { SeasonLabel } from '../Characters'
import { THEMES } from '../data/themes'
import { image } from '../images'
import { SITE_NAME } from '../useBlog'

// 只在用户打开声音时启动；用交错的长短音模拟八音盒，不需要远程音频。
function TitleSound() {
  const [playing, setPlaying] = useState(false)
  const music = useRef(null)

  useEffect(() => () => music.current?.close(), [])

  function toggle() {
    if (music.current) {
      music.current.close()
      music.current = null
      setPlaying(false)
      return
    }
    const audio = new AudioContext()
    music.current = audio
    const melody = [64, 67, 71, 74, 76, null, 71, null, 69, 72, 76, 79, 74, null, null, null,
      62, 66, 69, 72, 74, null, 71, null, 67, 71, 74, 69, 67, null, null, null]
    const sampleRate = 22050
    const phrase = audio.createBuffer(1, sampleRate * 16, sampleRate)
    const samples = phrase.getChannelData(0)
    melody.forEach((note, beat) => {
      if (!note) return
      const frequency = 440 * 2 ** ((note - 69) / 12)
      for (let i = 0; i < sampleRate * 2; i++) {
        const t = i / sampleRate
        const angle = 2 * Math.PI * frequency * t
        const volume = Math.min(1, t * 70) * Math.exp(-3.3 * t) * 0.075
        samples[beat * sampleRate / 2 + i] += (Math.sin(angle) + 0.2 * Math.sin(2 * angle)) * volume
      }
    })
    const player = audio.createBufferSource()
    player.buffer = phrase
    player.loop = true
    player.connect(audio.destination)
    player.start()
    setPlaying(true)
  }

  if (!window.AudioContext) return null
  const label = playing ? '关闭音乐' : '开启音乐'
  return <button type="button" title={label} aria-label={label} aria-pressed={playing} onClick={toggle}>
    {playing ? <Volume2 /> : <VolumeX />}
  </button>
}

function Fullscreen() {
  const [full, setFull] = useState(Boolean(document.fullscreenElement))
  useEffect(() => {
    const update = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  if (!document.fullscreenEnabled) return null
  const label = full ? '退出全屏' : '进入全屏'
  return <button type="button" title={label} aria-label={label} onClick={() => {
    const change = full ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    change.catch(() => {})
  }}>{full ? <Minimize /> : <Maximize />}</button>
}

const particles = Array.from({ length: 44 }, (_, i) => ({
  left: `${(i * 37 + 3) % 101}%`,
  width: `${i % 3 === 0 ? 11 + i % 11 : 3 + i % 6}px`,
  animationDuration: `${9 + (i % 7) * 1.65}s`,
  animationDelay: `${-((i * 3.73) % 19)}s`,
}))

function TitleLogo() {
  return <div className="title-logo">
    <h1 id="title-name" aria-label={SITE_NAME}>
      <span>{SITE_NAME.slice(0, 2)}</span><em>{SITE_NAME[2]}</em><span>{SITE_NAME.slice(3)}</span>
    </h1>
    <svg className="title-flourish" viewBox="0 0 640 140" fill="currentColor" aria-hidden="true">
      <g transform="translate(0 14)">
        <path d="M22 129Q124 96 352 117T611 92Q569 143 347 122T22 129Z"/>
        <path d="M98 137Q215 103 428 130Q228 111 98 137Z"/>
        <path d="M565 119Q585 104 598 74L598 83Q609 59 638 54Q628 63 625 75Q623 81 613 84L621 83Q616 93 602 96L612 95Q603 103 587 105Q609 76 626 65Q606 74 579 110L567 121Z"/>
      </g>
      <path d="M13 21Q14 36 27 37Q14 39 13 54Q11 39 0 37Q12 36 13 21M35 9Q36 17 42 18Q36 19 35 27Q34 19 28 18Q34 17 35 9M589 6Q591 22 604 24Q591 25 589 41Q587 25 575 24Q587 22 589 6M612 29Q613 37 620 38Q613 39 612 47Q611 39 604 38Q611 37 612 29"/>
    </svg>
    <div className="title-english" aria-hidden="true"><i/>KEION NOTES<i/></div>
  </div>
}

export default function StartScreen({ theme, setTheme, leaving, onEnter, onFinish }) {
  const screen = useRef(null)

  // 原页面预先渲染；模态层阻止后面的搜索、链接和滚动抢走操作。
  useLayoutEffect(() => {
    const dialog = screen.current
    dialog.showModal()
    dialog.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  function parallax(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const style = screen.current.style
    style.setProperty('--shift-x', `${(event.clientX / innerWidth - 0.5) * 22}px`)
    style.setProperty('--shift-y', `${(event.clientY / innerHeight - 0.5) * 14}px`)
  }

  function handleKey(event) {
    event.stopPropagation()
    if (event.target === screen.current && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      if (!leaving && !event.repeat) onEnter()
    }
  }

  return <dialog ref={screen} className="title-screen" aria-labelledby="title-name" tabIndex={-1}
    data-leaving={leaving} onPointerMove={parallax} onKeyDown={handleKey}
    onCancel={event => { event.preventDefault(); if (!leaving) onEnter() }}
    onAnimationEnd={event => {
      if (leaving && event.target === event.currentTarget && !event.nativeEvent.pseudoElement) onFinish()
    }}>
    <div key={theme.id} className="title-art" aria-hidden="true">
      <div className="title-view">
        <img className="animate-ken-burns" src={image(`scene-${theme.id}`)} fetchPriority="high" alt="" />
      </div>
      <div className="title-light" />
      <div className="title-portrait">
        <img className="animate-float-slow" src={image(`title-${theme.id}`)} fetchPriority="high" alt="" />
      </div>
    </div>
    <div className="title-particles" aria-hidden="true">
      {particles.map((style, i) => <i className="animate-drift-particle" style={style} key={i} />)}
    </div>
    <div className="title-corners" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="title-top">
      <SeasonLabel theme={theme} />
      <div className="title-tools flex"><TitleSound /><Fullscreen /></div>
    </div>
    <div className="title-center">
      <TitleLogo />
      <p className="title-quote" aria-live="polite">「 {theme.openingLine} 」</p>
      <div className="title-start-wrap">
        <button type="button" className="title-start animate-pulse-glow" disabled={leaving} onClick={onEnter}>
          <Play size={20} fill="currentColor" />点击进入<span>START</span>
        </button>
      </div>
    </div>
    <div className="title-bottom">
      <div role="group" aria-label="选择开场角色" className="title-choices flex">
        {THEMES.map(({ id, name }) => <button type="button" key={id} title={name} aria-label={name}
          aria-pressed={id === theme.id} onClick={() => setTheme(id)}>
          <img alt="" src={image(`avatar-${id}`)} draggable={false} />
        </button>)}
      </div>
      <div className="title-duty"><span>今日值日</span><strong>{theme.name}</strong></div>
    </div>
  </dialog>
}
