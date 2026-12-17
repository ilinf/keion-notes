import { useEffect, useLayoutEffect, useState } from 'react'
import { POSTS } from './data/posts'
import { THEMES } from './data/themes'

export const SITE_NAME = '轻音与随笔录'
export const PAGES = { home: '首页', archive: '文章归档', shelf: '我的书架', about: '关于我' }
export const CATEGORIES = [...new Set(POSTS.map((post) => post.category))]

function usePreference(key, initial) {
  const storageKey = `keion:${key}`
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) ?? initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(value)) }
    catch { /* 隐私浏览模式下仍可使用当前页面的状态 */ }
  }, [storageKey, value])
  return [value, setValue]
}

function getRoute() {
  const [, page, id] = location.hash.split('/')
  const post = page === 'post' && POSTS.find((entry) => String(entry.id) === id)
  const bookId = page === 'shelf' && id ? Number(id) : null
  return { page: post ? 'post' : Object.hasOwn(PAGES, page) ? page : 'home', post, bookId }
}

function nextCharacter(id) {
  const choices = THEMES.filter((item) => item.id !== id)
  return choices[Math.floor(Math.random() * choices.length)]?.id ?? id
}

export function useBlog() {
  const [route, setRoute] = useState(getRoute)
  const [themeId, setTheme] = usePreference('theme', THEMES[0].id)
  const [locked, setLocked] = usePreference('locked', false)
  const [dark, setDark] = usePreference('dark', false)
  const [likes, setLikes] = usePreference('likes', [])
  const theme = THEMES.find((entry) => entry.id === themeId) ?? THEMES[0]
  const shuffle = () => setTheme(nextCharacter(theme.id))
  const toggleLike = (id) => setLikes((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id])

  useEffect(() => {
    const onNavigate = () => {
      const next = getRoute()
      // 阅读及返回列表时沿用当前主题，只在切换主栏目时随机更换。
      if (!locked && route.page !== next.page && route.page !== 'post' && next.page !== 'post') {
        setTheme(nextCharacter(theme.id))
      }
      setRoute(next)
    }
    window.addEventListener('hashchange', onNavigate)
    return () => window.removeEventListener('hashchange', onNavigate)
  }, [locked, route.page, theme.id, setTheme])

  useLayoutEffect(() => {
    document.title = route.page === 'home' ? SITE_NAME : `${route.post?.title ?? PAGES[route.page]} · ${SITE_NAME}`
    const book = route.bookId && document.getElementById(`book-${route.bookId}`)
    if (book) book.scrollIntoView({ block: 'center' })
    else window.scrollTo(0, 0)
  }, [route])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.mode = dark ? 'dark' : 'light'
    root.dataset.theme = theme.id
    for (const key of ['primary', 'ink', 'haze', 'base']) root.style.setProperty(`--${key}`, theme[key])
    document.querySelector('meta[name="theme-color"]').content = dark ? '#141d2b' : theme.base
  }, [dark, theme])

  return { route, dark, setDark, likes, toggleLike, characters: { theme, setTheme, locked, setLocked, shuffle } }
}
