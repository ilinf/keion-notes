// 书架条目存放在 content/shelf/*.md，可在 Pages CMS 网页后台增删改与切换阅读状态。
import { parse as parseYaml } from 'yaml'

const files = import.meta.glob('/content/shelf/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

function parseDocument(raw) {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) return { data: {}, body: raw }
  let data = {}
  try {
    data = parseYaml(match[1]) ?? {}
  } catch (error) {
    console.warn('书架 frontmatter 解析失败：', error)
  }
  return { data, body: match[2] }
}

const seenIds = new Set()

function uniqueId(id) {
  let result = id
  let suffix = 2
  while (seenIds.has(result)) result = `${id}-${suffix++}`
  seenIds.add(result)
  return result
}

export const SHELF = Object.entries(files)
  .map(([path, raw]) => {
    const { data, body: rawBody } = parseDocument(raw)
    const slug = path.split('/').pop().replace(/\.md$/i, '')
    const rawId = data.id !== undefined && data.id !== null && String(data.id).trim() !== ''
      ? String(data.id).trim()
      : slug
    const id = uniqueId(rawId)
    const rawOrder = data.order !== undefined && data.order !== null && String(data.order).trim() !== ''
      ? Number(data.order)
      : 0
    const order = Number.isFinite(rawOrder) ? rawOrder : 0
    const cover = String(data.cover ?? '').trim()
      || (['1', '2', '3', '4', '5', '6'].includes(id) ? `/images/shelf-${id}.webp` : '/images/post-3.webp')

    return {
      id,
      slug,
      order,
      title: String(data.title ?? slug).trim(),
      type: String(data.type ?? '图书').trim() || '图书',
      creator: String(data.creator ?? '').trim(),
      status: String(data.status ?? '在读').trim() || '在读',
      note: String(data.note ?? '').trim() || rawBody.trim(),
      url: String(data.url ?? '').trim(),
      cover,
    }
  })
  .sort((a, b) => (a.order !== b.order ? a.order - b.order : b.slug.localeCompare(a.slug)))
