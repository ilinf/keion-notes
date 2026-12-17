import { useEffect, useRef } from 'react'

const DEFAULT_REPO = 'ilinf/keion-notes'
const DEFAULT_REPO_ID = 'R_kgDOWW6diA'
const DEFAULT_CATEGORY = 'Announcements'
const DEFAULT_CATEGORY_ID = 'DIC_kwDOWW6diM4DNseL'

export default function GiscusComments({
  term,
  theme = 'light',
  mapping = 'specific',
  repo = import.meta.env.VITE_GISCUS_REPO || DEFAULT_REPO,
  repoId = import.meta.env.VITE_GISCUS_REPO_ID || DEFAULT_REPO_ID,
  category = import.meta.env.VITE_GISCUS_CATEGORY || DEFAULT_CATEGORY,
  categoryId = import.meta.env.VITE_GISCUS_CATEGORY_ID || DEFAULT_CATEGORY_ID,
}) {
  const containerRef = useRef(null)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    container.replaceChildren()
    if (!repoId || !categoryId) return undefined

    const script = document.createElement('script')
    script.src = 'https://giscus.app/client.js'
    script.async = true
    script.crossOrigin = 'anonymous'

    const attributes = {
      'data-repo': repo,
      'data-repo-id': repoId,
      'data-category': category,
      'data-category-id': categoryId,
      'data-mapping': mapping,
      'data-term': term,
      'data-strict': '0',
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': themeRef.current,
      'data-lang': 'zh-CN',
      'data-loading': 'lazy',
    }
    for (const [name, value] of Object.entries(attributes)) {
      if (value !== undefined && value !== null && value !== '') script.setAttribute(name, String(value))
    }

    container.appendChild(script)
    return () => { container.replaceChildren() }
  }, [term, repo, repoId, category, categoryId, mapping])

  // 深浅色切换时通过 postMessage 让 Giscus iframe 换肤，不重新加载评论区。
  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    const sendTheme = () => {
      const iframe = container.querySelector('iframe.giscus-frame')
      iframe?.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app')
    }
    sendTheme()
    // iframe 是异步插入的，等它出现后再发送当前主题。
    const observer = new MutationObserver(sendTheme)
    observer.observe(container, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [theme])

  return <section className="comments" aria-label="评论区">
    <div ref={containerRef} />
  </section>
}
