import { Check, CloudSun, Flower2, LockKeyhole, LockKeyholeOpen, MoonStar, Palette, Shuffle, Snowflake, Sparkles } from 'lucide-react'
import { THEMES } from './data/themes'
import { image } from './images'

const season = { yukino: Snowflake, mahiru: CloudSun, yui: Flower2, iroha: MoonStar }

export function SeasonLabel({ theme }) {
  const Icon = season[theme.id] ?? Sparkles
  return <div className="season flex items-center"><Icon size={20} />{theme.label}<i/></div>
}

export function SideArt({ theme }) {
  return (
    <div className="side-art" aria-hidden="true">
      {['left', 'right'].map((side) => (
        <div className={side} key={side}>
          <img alt="" draggable="false" src={image(`${side}-${theme.id}`)} />
        </div>
      ))}
    </div>
  )
}

export function Banner({ theme, shuffle, setTheme }) {
  return (
    <section className="banner relative isolate overflow-hidden" aria-label="今日值日生">
      <div key={theme.id} className="landscape absolute inset-0 pointer-events-none" aria-hidden="true">
        <img className="scene" alt="" src={image(`scene-${theme.id}`)} fetchPriority="high" />
        <div className="mist absolute inset-0" />
        <img className="character" alt="" src={image(theme.id)} fetchPriority="high" />
        <div className="light absolute inset-0" />
        <div className="dust absolute inset-0" />
      </div>
      <div className="welcome relative" aria-live="polite" aria-atomic="true">
        <SeasonLabel theme={theme} />
        <h1>{theme.greeting}</h1>
        <p>{theme.quote}</p>
        <div className="banner-bottom flex items-center">
          <span className="duty inline-flex items-center" title={theme.series}>
            <Sparkles size={16}/>今日值日<span className="divider"/><strong>{theme.name}</strong>
          </span>
          <button type="button" className="mobile-shuffle" onClick={shuffle} aria-label="随机换一位"><Shuffle size={17} /></button>
        </div>
      </div>
      <div className="slides absolute flex items-center" role="group" aria-label="横幅切换">
        {THEMES.map(({ id, name }) => <button key={id} type="button" aria-label={`切换到${name}`} aria-pressed={id === theme.id} onClick={() => setTheme(id)}><span/></button>)}
      </div>
    </section>
  )
}

export function ThemePanel({ theme, locked, setLocked, setTheme, shuffle }) {
  return (
    <section className="panel side-panel themes">
      <div className="flex items-center justify-between">
        <h2 className="panel-title"><Palette/>角色主题</h2>
        <button type="button" className="text-action" onClick={shuffle}><Shuffle size={15}/>换一位</button>
      </div>
      <div className="flex justify-between portraits" role="group" aria-label="选择角色主题">
        {THEMES.map(({ id, name, series }) => {
          const active = id === theme.id
          return (
            <button type="button" key={id} aria-label={name} title={`${name} · ${series}`} aria-pressed={active} onClick={() => setTheme(id)}>
              <span className="portrait block relative">
                <img alt="" src={image(`avatar-${id}`)} width="60" height="60" />
                {active && <span className="selected"><Check size={11} strokeWidth={3.5} /></span>}
              </span>
              {name.split(' ').at(-1)}
            </button>
          )
        })}
      </div>
      <button type="button" role="switch" aria-checked={!locked} aria-label="切换页面时自动更换角色" onClick={() => setLocked(!locked)} className="auto-switch flex w-full items-center">
        {locked ? <LockKeyhole size={15}/> : <LockKeyholeOpen size={15}/>}
        <span className="mr-auto">{locked ? '已锁定当前角色' : '切换页面时自动换角色'}</span>
        <span className="switch-track" />
      </button>
    </section>
  )
}
