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
  const iframeRef = useRef(null)
  const iframeLoadedRef = useRef(false)
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined
    container.replaceChildren()
    iframeRef.current = null
    iframeLoadedRef.current = false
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

    let removeLoadListener = null
    const onIframeLoad = () => {
      iframeLoadedRef.current = true
      // iframe 加载完成后同步一次当前主题；主题变化时也会走这里，不会在 about:blank 阶段报跨域警告。
      iframeRef.current?.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: themeRef.current } } },
        'https://giscus.app'
      )
    }
    const attachIframe = () => {
      const iframe = container.querySelector('iframe.giscus-frame')
      if (!iframe || iframe === iframeRef.current) return
      if (removeLoadListener) removeLoadListener()
      iframeRef.current = iframe
      iframeLoadedRef.current = false
      iframe.addEventListener('load', onIframeLoad)
      removeLoadListener = () => iframe.removeEventListener('load', onIframeLoad)
    }
    const observer = new MutationObserver(attachIframe)
    observer.observe(container, { childList: true, subtree: true })
    attachIframe()

    return () => {
      observer.disconnect()
      if (removeLoadListener) removeLoadListener()
      container.replaceChildren()
      iframeRef.current = null
      iframeLoadedRef.current = false
    }
  }, [term, repo, repoId, category, categoryId, mapping])

  // 深浅色切换时通过 postMessage 让 Giscus iframe 换肤，不重新加载评论区。
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe || !iframeLoadedRef.current) return
    iframe.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app')
  }, [theme])

  return <section className="comments" aria-label="评论区">
    <div ref={containerRef} />
  </section>
}
