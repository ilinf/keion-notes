// 文章存放在 content/posts/*.md，可在 Pages CMS 网页后台编辑。
// 这里在构建时读取全部 Markdown，解析 frontmatter 后按发布日期从新到旧导出。
import { parse as parseYaml } from 'yaml'

const files = import.meta.glob('/content/posts/*.md', {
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
    console.warn('文章 frontmatter 解析失败：', error)
  }
  return { data, body: match[2] }
}

function formatDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const text = String(value ?? '').trim()
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(text)
  return match ? match[1] : text
}

function estimateReadTime(body) {
  const chars = body.replace(/```[\s\S]*?```/g, '').replace(/\s+/g, '').length
  return `${Math.max(1, Math.round(chars / 250))} min`
}

function normalizeTags(value) {
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean)
  if (typeof value === 'string') return value.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean)
  return []
}

const seenIds = new Set()

function uniqueId(id) {
  let result = id
  let suffix = 2
  while (seenIds.has(result)) result = `${id}-${suffix++}`
  seenIds.add(result)
  return result
}

export const POSTS = Object.entries(files)
  .map(([path, raw]) => {
    const { data, body: rawBody } = parseDocument(raw)
    const slug = path.split('/').pop().replace(/\.md$/i, '')
    const rawId = data.id !== undefined && data.id !== null && String(data.id).trim() !== '' ? String(data.id).trim() : slug
    const id = uniqueId(rawId)
    const body = rawBody.trim()
    const likes = Number(data.likes)
    return {
      id,
      title: String(data.title ?? slug),
      excerpt: String(data.excerpt ?? ''),
      date: formatDate(data.date),
      readTime: String(data.readTime ?? '').trim() || estimateReadTime(body),
      category: String(data.category ?? '日常碎片'),
      tags: normalizeTags(data.tags),
      likes: Number.isFinite(likes) ? likes : 0,
      cover: String(data.cover ?? '').trim() || `/images/post-${id}.webp`,
      body,
    }
  })
  .sort((a, b) => b.date.localeCompare(a.date))
