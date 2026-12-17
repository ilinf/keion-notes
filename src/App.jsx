import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Header } from './Header'
import { Banner, SideArt, ThemePanel } from './Characters'
import { PostList, Reader, Archive } from './Posts'
import { About } from './About'
import { Bookshelf, ReadingNow } from './Library'
import { SITE_NAME, useBlog } from './useBlog'

export default function App() {
  const { route, characters, dark, setDark } = useBlog()
  const [category, setCategory] = useState('全部')
  const { page, post } = route
  return (
    <>
      <a href="#main" className="skip-link" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus() }}>跳到正文</a>
      <Header theme={characters.theme} page={page} dark={dark} setDark={setDark} />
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
          </aside>
        </div>
      </main>
      <footer className="frame flex justify-between items-center">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <button className="inline-flex items-center gap-1" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>回到顶部<ArrowUp size={15}/></button>
      </footer>
    </>
  )
}
