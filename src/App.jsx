import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Header } from './Header'
import StartScreen from './components/StartScreen'
import { MusicFileInput, MusicOrb, MusicPanel } from './components/MusicPlayer'
import { Banner, SideArt, ThemePanel } from './Characters'
import { PostList, Reader, Archive } from './Posts'
import { About } from './About'
import { Bookshelf, ReadingNow } from './Library'
import { useMusicPlayer } from './hooks/useMusicPlayer'
import { SITE_NAME, useBlog } from './useBlog'

function initialScreen() {
  try { return sessionStorage.getItem('blog_entered') === 'true' ? 'blog' : 'title' }
  catch { return 'title' }
}

export default function App() {
  const { route, characters, dark, setDark } = useBlog()
  const player = useMusicPlayer()
  const musicPanelRef = useRef(null)
  const [panelVisible, setPanelVisible] = useState(true)
  const [category, setCategory] = useState('全部')
  const [screen, setScreen] = useState(initialScreen)
  const { page, post } = route

  useEffect(() => {
    if (screen !== 'entering') return
    // 动画被浏览器或用户样式中断时，也不能让读者停在开屏。
    const fallback = window.setTimeout(() => setScreen('blog'), 1000)
    return () => window.clearTimeout(fallback)
  }, [screen])

  useEffect(() => {
    const el = musicPanelRef.current
    if (!el || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setPanelVisible(entry.isIntersecting),
      { rootMargin: '-74px 0px -12px 0px', threshold: 0.45 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [page])

  function enterBlog() {
    try { sessionStorage.setItem('blog_entered', 'true') }
    catch { /* 禁止存储时，本次访问仍然可以继续 */ }
    setScreen(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'blog' : 'entering')
  }

  return (
    <>
      {screen !== 'blog' && <StartScreen theme={characters.theme} setTheme={characters.setTheme}
        leaving={screen === 'entering'} onEnter={enterBlog} onFinish={() => setScreen('blog')} />}
      <a href="#main" className="skip-link" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus() }}>跳到正文</a>
      <Header theme={characters.theme} page={page} dark={dark} setDark={setDark} onShowTitle={() => setScreen('title')} />
      <SideArt theme={characters.theme} />
      <main className="frame" id="main" tabIndex={-1}>
        {page !== 'post' && <Banner {...characters} />}
        <div className="columns-layout grid items-start">
          <div className="min-w-0">
            {page === 'home' && <PostList {...{ category, setCategory }} themeId={characters.theme.id} />}
            {page === 'post' && <Reader key={post.id} post={post} dark={dark} themeId={characters.theme.id} />}
            {page === 'archive' && <Archive />}
            {page === 'shelf' && <Bookshelf key={route.bookId} selected={route.bookId} />}
            {page === 'about' && <About theme={characters.theme} />}
          </div>
          <aside className="grid list-gap min-w-0">
            <ThemePanel {...characters} />
            {page !== 'shelf' && <ReadingNow />}
            <MusicPanel theme={characters.theme} player={player} panelRef={musicPanelRef} />
          </aside>
        </div>
      </main>
      <MusicFileInput player={player} />
      <MusicOrb theme={characters.theme} player={player} hidden={screen !== 'blog' || panelVisible} />
      <footer className="frame flex justify-between items-center">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <button className="inline-flex items-center gap-1" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>回到顶部<ArrowUp size={15}/></button>
      </footer>
    </>
  )
}
