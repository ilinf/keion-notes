import { useEffect, useLayoutEffect, useState } from 'react'
import { POSTS } from './data/posts'
import { THEMES } from './data/themes'

export const SITE_NAME = '拾音与随笔录'
export const SITE_START_DATE = '2026-07-14'
export const PAGES = { home: '首页', archive: '文章归档', shelf: '我的书架', about: '关于我' }
export const CATEGORIES = [...new Set(POSTS.map((post) => post.category))]

function usePreference(key, initial, storage = 'localStorage') {
  const storageKey = `keion:${key}`
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(window[storage].getItem(storageKey))
      if (saved != null) return saved
    } catch { /* 存储不可用时仍然可以进入博客 */ }
    return typeof initial === 'function' ? initial() : initial
  })
  useEffect(() => {
    try { window[storage].setItem(storageKey, JSON.stringify(value)) }
    catch { /* 隐私浏览模式下仍可使用当前页面的状态 */ }
  }, [storage, storageKey, value])
  return [value, setValue]
}

function safeDecode(text) {
  try { return decodeURIComponent(text) }
  catch { return text }
}

function getRoute() {
  const [, page, rawId] = location.hash.split('/')
  const id = rawId ? safeDecode(rawId) : null
  const post = page === 'post' && id && POSTS.find((entry) => String(entry.id) === id)
  const bookId = page === 'shelf' && id ? id : null
  return { page: post ? 'post' : Object.hasOwn(PAGES, page) ? page : 'home', post, bookId }
}

function nextCharacter(id) {
  const choices = THEMES.filter((item) => item.id !== id)
  return choices[Math.floor(Math.random() * choices.length)]?.id ?? id
}

export function useBlog() {
  const [route, setRoute] = useState(getRoute)
  // 新标签页从整个主题池抽取一次，标题页、正文和刷新都沿用本标签页的选择。
  const [themeId, setTheme] = usePreference('theme', nextCharacter, 'sessionStorage')
  const [locked, setLocked] = usePreference('locked', false)
  const [dark, setDark] = usePreference('dark', false)
  const theme = THEMES.find((entry) => entry.id === themeId) ?? THEMES[0]
  const shuffle = () => setTheme(nextCharacter(theme.id))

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

  return { route, dark, setDark, characters: { theme, setTheme, locked, setLocked, shuffle } }
}
