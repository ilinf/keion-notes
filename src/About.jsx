import { useState } from 'react'
import { ArrowRight, BookHeart, Clapperboard, CodeXml, Headphones, Heart, MessageCircleMore, MoonStar, PenLine, Sparkles } from 'lucide-react'
import { image } from './images'

const interests = [
  [Clapperboard, '青春校园番'],
  [BookHeart, '治愈系轻小说'],
  [MoonStar, '深夜写作'],
  [PenLine, '不定期更新'],
]

function Chapter({ number, name, icon: Icon, children }) {
  return <header className="chapter">
    <div className="chapter-label" aria-hidden="true">
      <Icon size={17} />CHAPTER {number} <span>//</span> {name}
    </div>
    <h2>{children}</h2>
  </header>
}

const hitMarks = ['💢', '💦', '✨']

function CharacterNote({ theme }) {
  const name = theme.name.split(' ').at(-1)
  const [turn, setTurn] = useState(0)
  const [mark, setMark] = useState(null)

  function handleHit() {
    const choices = hitMarks.filter(item => item !== mark)
    setMark(choices[Math.floor(Math.random() * choices.length)])
    setTurn(n => n + 1)
  }

  // 只重新挂载反馈层和气泡，连点时按钮保留焦点，贴纸不必重新加载。
  return <div className="character-note">
    <button type="button" className="chibi-button" onClick={handleHit}
      aria-label={`戳一戳${name}，换一句话`} title={`戳一戳${name}`}>
      <img alt="" src={image(`note-${theme.id}`)} draggable="false" />
      <MessageCircleMore className="chat-hint" size={19} aria-hidden="true" />
      {mark && <span className="chibi-feedback" key={turn} aria-hidden="true">
        <span className="hit-mark" onAnimationEnd={() => setMark(null)}>{mark}</span>
      </span>}
    </button>
    <div className="speech-slot" aria-live="polite" aria-atomic="true">
      <p className="speech" key={turn}>
        <strong>{name}</strong>
        <span className="speech-text">{theme.aboutQuotes[turn % theme.aboutQuotes.length]}</span>
      </p>
    </div>
  </div>
}

export function About({ theme }) {
  return <div className="about grid list-gap">
    <section className="panel paper profile">
      <div className="profile-copy">
        <Chapter number="01" name="PROFILE" icon={Sparkles}>关于我与这个小站</Chapter>
        <p className="story">你好，欢迎来我的秘密基地坐坐。晚饭后，我喜欢戴上耳机补番、读轻小说。有时只想改个按钮的颜色，一抬头就过了零点。</p>
        <ul className="interests" aria-label="我的喜好与写作习惯">
          {interests.map(([Icon, text]) => <li key={text}><Icon size={14} />{text}</li>)}
        </ul>
      </div>
      <figure className="desk-photo">
        <img src={image('post-2')} alt="夜里亮着台灯的书桌，屏幕上是海边的风景和写到一半的代码" />
        <figcaption>23:47 · My desk <Heart size={16}/></figcaption>
      </figure>
      <CharacterNote key={theme.id} theme={theme} />
    </section>

    <div className="about-stories grid list-gap">
      <section className="panel paper">
        <Chapter number="02" name="MELODY" icon={Headphones}>为什么叫轻音与随笔录？</Chapter>
        <p className="story">我爱听着轻音乐写随笔。再听见熟悉的旋律，就能想起写那篇文章的夜晚，窗户开了多大，手边的茶凉了没有。</p>
        <a className="text-action" href="#/shelf">逛逛我的书架<ArrowRight size={16}/></a>
      </section>
      <section className="panel paper">
        <Chapter number="03" name="DEV LOG" icon={CodeXml}>小站的技术日常</Chapter>
        <p className="story">我用 React 和 Tailwind CSS 搭了这个小站。起初只想换换配色，后来请了四位值日生。点一下头像，连鼠标都跟着换装了。</p>
        <a className="text-action" href="#/post/2">看看角色主题是怎么做的<ArrowRight size={16}/></a>
      </section>
    </div>
  </div>
}
