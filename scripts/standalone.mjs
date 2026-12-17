// 先运行 npm.cmd run build，再运行 node scripts/standalone.mjs [输出文件.html]。
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve, sep } from 'node:path'

const dist = resolve(import.meta.dirname, '../dist')
const index = join(dist, 'index.html')
const output = resolve(process.argv[2] || join(dist, '../../轻音与随笔录.html'))
const mime = {
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
}

function asset(url, base = dist) {
  const path = decodeURIComponent(url.split(/[?#]/)[0])
  const file = path.startsWith('/') ? resolve(dist, `.${path}`) : resolve(base, path)
  if (!file.startsWith(dist + sep)) throw new Error(`资源不在 dist 内：${url}`)
  return file
}

function dataUri(file) {
  const type = mime[extname(file).toLowerCase()]
  if (!type) throw new Error(`未知的资源格式：${file}`)
  return `data:${type};base64,${readFileSync(file, 'base64')}`
}

function inlineStyle(file) {
  // CSS 中的字体路径相对于样式表，而不是 index.html。
  const css = readFileSync(file, 'utf8').replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (match, _, url) => {
    if (/^(data:|#)/i.test(url)) return match
    return `url("${dataUri(asset(url, dirname(file)))}")`
  })
  return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`
}

if (!existsSync(index)) throw new Error('缺少 dist/index.html，请先运行 npm.cmd run build。')
const images = Object.fromEntries(readdirSync(join(dist, 'images'))
  .filter(name => /\.webp$/i.test(name))
  .map(name => [name.slice(0, -5), dataUri(join(dist, 'images', name))]))

// 保留 module 的延迟执行时机；所有资源在 React 首次渲染前就绪。
const html = readFileSync(index, 'utf8')
  .replace(/<link\b[^>]*>/gi, tag => {
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1]
    if (/\brel=["']stylesheet["']/i.test(tag)) return inlineStyle(asset(href))
    if (/\brel=["']modulepreload["']/i.test(tag)) throw new Error('离线导出需要单个 JS 入口，请检查 Vite 分包配置。')
    return tag
  })
  .replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (_, src) => {
    const js = readFileSync(asset(src), 'utf8')
    const code = `window.__BLOG_IMAGES__=${JSON.stringify(images)};\n${js}`
    return `<script type="module">\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`
  })

if (!html.includes('window.__BLOG_IMAGES__=')) throw new Error('未找到构建后的 JS 入口。')
mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, html)
console.log(`已导出 ${output}（${Object.keys(images).length} 张图片）`)
