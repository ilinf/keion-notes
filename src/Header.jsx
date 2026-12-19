import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { House, BookOpen, Library, UserRound, Search, Moon, Sun, Menu, X, ArrowUpRight, SearchX, Clapperboard } from 'lucide-react'
import { PAGES, SITE_NAME } from './useBlog'
import { POSTS } from './data/posts'
import { image } from './images'
import { featherIcon } from './feather'

const icons = { home: House, archive: BookOpen, shelf: Library, about: UserRound }

export function Header({ page, dark, setDark, theme, onShowTitle }) {
  const feather = useMemo(() => featherIcon(theme), [theme])
  useLayoutEffect(() => {
    document.querySelector('link[rel="icon"]').href = feather
  }, [feather])

  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const header = useRef(null)
  const searchButton = useRef(null)
  const openSearch = () => { setMenu(false); setSearch(true) }
  useEffect(() => {
    const keydown = (event) => {
      if (event.key === 'Escape') setMenu(false)
      if (!search && !event.isComposing && (event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))) {
        event.preventDefault()
        openSearch()
      }
    }
    const outside = (event) => { if (!header.current?.contains(event.target)) setMenu(false) }
    const close = () => { setMenu(false); setSearch(false) }
    window.addEventListener('keydown', keydown)
    window.addEventListener('pointerdown', outside)
    window.addEventListener('hashchange', close)
    return () => {
      window.removeEventListener('keydown', keydown)
      window.removeEventListener('pointerdown', outside)
      window.removeEventListener('hashchange', close)
    }
  }, [search])

  function navigate(event) {
    setMenu(false)
    if (event.currentTarget.hash === location.hash) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <header className="site-header sticky top-0 z-30" ref={header}>
      <div className="frame header-row flex items-center justify-between">
        <a className="brand flex items-center shrink-0" href="#/home" onClick={navigate}>
          <img src={feather} alt="" width="40" height="40" />{SITE_NAME}
        </a>
        <nav id="navigation" aria-label="主导航" data-expanded={menu}>
          {Object.entries(PAGES).map(([id, label]) => {
            const Icon = icons[id]
            return <a key={id} href={`#/${id}`} aria-current={page === id ? 'page' : undefined} onClick={navigate}>
              <Icon size={18} />{label}
            </a>
          })}
        </nav>
        <div className="header-actions flex items-center">
          <button type="button" className="search-button flex items-center" ref={searchButton} onClick={openSearch} aria-label="搜索文章" title="搜索文章（/）">
            <Search size={18}/><span>搜索文章</span><kbd>/</kbd>
          </button>
          <button className="icon-button" onClick={() => setDark(!dark)} title={dark ? '切换到浅色模式' : '切换到深色模式'} aria-label={dark ? '切换到浅色模式' : '切换到深色模式'}>
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>
          <button type="button" className="icon-button" title="返回标题页" aria-label="返回标题页" onClick={() => { setMenu(false); onShowTitle() }}>
            <Clapperboard size={20} />
          </button>
          <button className="icon-button menu-button" aria-label="导航菜单" aria-controls="navigation" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {search && <SearchDialog close={() => {setSearch(false); searchButton.current?.focus({ preventScroll: true })}} />}
    </header>
  )
}

function SearchDialog({ close }) {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().trim().split(/\s+/)
  const results = POSTS.filter((post) => {
    const text = [post.title, post.category, ...post.tags, post.excerpt, ...post.body].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return (
    <dialog ref={dialog} className="search-modal panel" aria-label="站内搜索" onCancel={close} onClick={(event) => { if (event.target === dialog.current) close() }}>
      <div className="search-inner">
        <form className="flex items-center gap-3" onSubmit={(event) => {
          event.preventDefault()
          if (results.length) { location.hash = `/post/${results[0].id}`; close() }
        }}>
          <Search size={22} className="accent" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="搜索标题、标签或正文" placeholder="搜索标题、标签或正文…" className="min-w-0 flex-1" autoFocus />
          <button aria-label="关闭搜索" type="button" className="icon-button" onClick={close}><X size={20} /></button>
        </form>
        <div className="px-5 pt-4 pb-2 muted text-sm" role="status">{query.trim() ? `找到 ${results.length} 篇随笔` : '最近发布'}</div>
        <div className="search-results">
          {results.map((post) => <a key={post.id} href={`#/post/${post.id}`} className="flex items-center gap-4" onClick={close}>
            <img className="rounded-lg object-cover shrink-0" width="70" height="50" alt="" src={image(`post-${post.id}`)} />
            <div className="flex-1 min-w-0"><h3 className="font-semibold">{post.title}</h3><span className="text-xs muted">{post.category} · {post.date}</span></div>
            <ArrowUpRight size={16} className="muted shrink-0" />
          </a>)}
          {!results.length && <div className="py-10 text-center muted"><SearchX className="mx-auto mb-4" size={32}/>没有匹配的文章，换个关键词试试。</div>}
        </div>
      </div>
    </dialog>
  )
}
