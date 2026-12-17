// 相对路径可兼容子目录部署；单文件导出版在此提供内嵌图片。
// 支持三种写法：图片名（post-1）、仓库内路径（/images/post-7.webp）和完整 URL。
export function image(src) {
  if (!src) return ''
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:')) return src
  const clean = String(src).replace(/^\.?\//, '')
  const name = clean.split('/').pop().replace(/\.[^./]+$/, '')
  if (window.__BLOG_IMAGES__?.[name]) return window.__BLOG_IMAGES__[name]
  if (clean.includes('/')) return `./${clean}`
  return `./images/${clean.includes('.') ? clean : `${clean}.webp`}`
}
