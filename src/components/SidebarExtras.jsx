import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowUp, CalendarDays, Cat, Radio, Sparkles, X } from 'lucide-react'
import { POSTS } from '../data/posts'
import { SITE_NAME, SITE_START_DATE } from '../useBlog'

function calcOperatingDays(startStr) {
  const [y, m, d] = startStr.split('-').map(Number)
  const start = new Date(y, (m || 1) - 1, d || 1)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.floor((today - start) / 86400000) + 1
  return Math.max(1, diff)
}

function getOrCreateVisitorBadge() {
  const key = 'keion:visitor-badge'
  try {
    const saved = window.localStorage.getItem(key)
    if (saved) return saved
  } catch { /* 隐私模式降级 */ }

  const presets = [
    '第 404 号路人',
    '第 404 号路人',
    '第 233 号茶客',
    '第 520 号夜猫',
    '第 707 号旅人',
    '第 108 号书友',
  ]
  const roles = ['路人', '茶客', '夜猫', '旅人', '读者']
  const badge = Math.random() < 0.42
    ? presets[Math.floor(Math.random() * presets.length)]
    : `第 ${101 + Math.floor(Math.random() * 898)} 号${roles[Math.floor(Math.random() * roles.length)]}`

  try {
    window.localStorage.setItem(key, badge)
  } catch { /* 忽略写入异常 */ }
  return badge
}

function getLampStatus(hour) {
  if (hour >= 0 && hour < 6) {
    return { key: 'cat', label: '深夜变猫中', dot: 'violet', sub: '嘘，键盘上有小猫脚印' }
  }
  if (hour >= 6 && hour < 12) {
    return { key: 'open', label: '晨间营业中', dot: 'green', sub: '热茶刚泡好，欢迎光临' }
  }
  if (hour >= 12 && hour < 18) {
    return { key: 'slack', label: '午后摸鱼中', dot: 'amber', sub: '假装调样式，其实在听歌' }
  }
  return { key: 'online', label: '戴耳机在线', dot: 'theme', sub: '台灯亮着，正在收集灵感' }
}

const CHARACTER_EGGS = {
  yukino: (badge) => `雪乃合上书瞥了一眼灯牌：「${badge}，被我抓到一起摸鱼了哦……茶给你留了一杯。」`,
  mahiru: (badge) => `真昼轻轻递来一碟曲奇：「欢迎 ${badge}，累了的话就歇一会儿吧，别熬太晚呀。」`,
  yui: (badge) => `结衣探出脑袋招手：「呀哈喽！是 ${badge} 耶！快来一起听歌吃草莓饼干～」`,
  iroha: (badge) => `伊吕波在本子上记了一笔：「前辈你看，${badge} 把摸鱼信号灯戳亮啦，要请客喝奶茶哦～」`,
}

export function SiteHeartbeat() {
  const days = useMemo(() => calcOperatingDays(SITE_START_DATE), [])
  const latestDate = POSTS[0]?.date || SITE_START_DATE

  return (
    <section className="panel side-panel heartbeat-panel" aria-label="建站心跳">
      <div className="flex items-center justify-between">
        <h2 className="panel-title"><Activity />建站心跳</h2>
        <svg className="heartbeat-ecg" viewBox="0 0 68 20" fill="none" aria-hidden="true">
          <path
            d="M2 11 H18 L23 4 L29 17 L35 7 L39 11 H66"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="heartbeat-grid">
        <div className="heartbeat-cell">
          <span className="heartbeat-label">已营业</span>
          <div className="heartbeat-value">
            <strong>{days}</strong>
            <span>天</span>
          </div>
        </div>
        <div className="heartbeat-cell">
          <span className="heartbeat-label">文章总数</span>
          <div className="heartbeat-value">
            <strong>{POSTS.length}</strong>
            <span>篇</span>
          </div>
        </div>
      </div>

      <div className="heartbeat-footer">
        <span className="inline-flex items-center gap-1.5 muted">
          <CalendarDays size={14} />最近一次更新
        </span>
        <time className="heartbeat-date" dateTime={latestDate}>{latestDate}</time>
      </div>
    </section>
  )
}

export function EasterEggLamp({ theme }) {
  const [badge] = useState(getOrCreateVisitorBadge)
  const [hour, setHour] = useState(() => new Date().getHours())
  const [eggIndex, setEggIndex] = useState(-1)

  useEffect(() => {
    const timer = window.setInterval(() => setHour(new Date().getHours()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const status = getLampStatus(hour)
  const eggs = useMemo(() => {
    const charLine = (CHARACTER_EGGS[theme.id] || CHARACTER_EGGS.yukino)(badge)
    return [
      charLine,
      `🐾 小站都市传说：凌晨两点后如果文章突然多了一行喵星语，说明站长真的变成猫踩到键盘了。`,
      `🎐 拾音签文：恭喜 ${badge} 抽中「今日宜慢下来听完一首八音盒」好运 Buff ✦`,
      `🍵 摸鱼暗号已确认：站长表面在调 1px 的圆角，实际上已经盯着窗外发呆十分钟啦。`,
    ]
  }, [theme.id, badge])

  function triggerEgg() {
    setEggIndex((prev) => (prev + 1) % eggs.length)
  }

  return (
    <section className="panel side-panel lamp-panel" aria-label="彩蛋状态灯">
      <div className="flex items-center justify-between">
        <h2 className="panel-title"><Radio />彩蛋状态灯</h2>
        <span className="visitor-chip" title="你的专属路人通行证">{badge}</span>
      </div>

      <button
        type="button"
        className="lamp-board"
        onClick={triggerEgg}
        aria-expanded={eggIndex >= 0}
        title="点击灯牌触发小彩蛋"
      >
        <span className="lamp-dot" data-tone={status.dot} aria-hidden="true" />
        <span className="lamp-copy">
          <strong>{status.label}</strong>
          <small>{status.sub}</small>
        </span>
        <span className="lamp-sparkle" aria-hidden="true">
          <Sparkles size={15} />
        </span>
      </button>

      {eggIndex >= 0 ? (
        <div className="lamp-popover" key={eggIndex} role="status" aria-live="polite">
          <p>{eggs[eggIndex]}</p>
          <button
            type="button"
            className="lamp-popover-close"
            aria-label="收起彩蛋提示"
            title="收起提示"
            onClick={() => setEggIndex(-1)}
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <div className="lamp-hint">戳一戳状态灯牌，掉落随机小彩蛋 ✦</div>
      )}
    </section>
  )
}

const FOOTER_MINIS = [
  '凌晨两点后站长可能正在变成猫',
  '喵呜～今晚的月亮和代码都刚刚好 🐾',
  '若捡到掉落在页脚的小音符，请替我收好 ♪',
]

export function FooterTheater() {
  const [lineIdx, setLineIdx] = useState(0)

  return (
    <footer className="frame site-footer flex justify-between items-center gap-4">
      <div className="footer-theater flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <span className="footer-dot" aria-hidden="true">·</span>
        <button
          type="button"
          className="footer-persona"
          onClick={() => setLineIdx((i) => (i + 1) % FOOTER_MINIS.length)}
          title="戳一下切换页脚小剧场"
        >
          <Cat size={14} className="footer-cat-icon" aria-hidden="true" />
          <span>{FOOTER_MINIS[lineIdx]}</span>
        </button>
      </div>
      <button
        type="button"
        className="back-top-btn inline-flex items-center gap-1.5 shrink-0"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        回到顶部<ArrowUp size={14} />
      </button>
    </footer>
  )
}

const EDGE_MOTES = [
  { pos: '18%', size: '7px', dur: '21s', delay: '-3s', kind: 'petal' },
  { pos: '42%', size: '5px', dur: '25s', delay: '-11s', kind: 'star' },
  { pos: '68%', size: '6px', dur: '19s', delay: '-7s', kind: 'petal' },
  { pos: '30%', size: '4px', dur: '23s', delay: '-16s', kind: 'dot' },
]

export function MarginAmbiance() {
  return (
    <div className="margin-ambiance" aria-hidden="true">
      {['left', 'right'].map((side) => (
        <div key={side} className={`margin-strip is-${side}`}>
          <div className="margin-texture" />
          <div className="margin-corner is-top"><i /><span>✦</span></div>
          <div className="margin-corner is-bottom"><i /><span>♪</span></div>
          <div className="margin-motes">
            {EDGE_MOTES.map((mote, idx) => (
              <span
                key={idx}
                data-kind={mote.kind}
                style={{
                  '--x': mote.pos,
                  '--sz': mote.size,
                  '--dur': mote.dur,
                  '--delay': mote.delay,
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
