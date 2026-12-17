import { supabase } from '../lib/supabase'

// 继续沿用旧版的键名和数组格式，升级后读者之前点过的赞不会丢。
const STORAGE_KEY = 'keion:likes'

export const remoteLikesEnabled = Boolean(supabase)

export function getLocalLikedSet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(parsed) ? parsed.map((id) => String(id)) : [])
  } catch {
    return new Set()
  }
}

export function setLocalLiked(slug, liked) {
  const key = String(slug)
  const ids = getLocalLikedSet()
  if (liked) ids.add(key)
  else ids.delete(key)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch {
    // 隐私浏览模式下忽略写入失败
  }
}

export async function fetchPostLikes(slug) {
  if (!supabase) return null
  try {
    const { data, error } = await supabase
      .from('post_likes')
      .select('likes_count')
      .eq('post_slug', String(slug))
      .maybeSingle()

    if (error) {
      console.error('获取点赞数失败:', error.message)
      return null
    }
    const count = Number(data?.likes_count ?? 0)
    return Number.isFinite(count) ? Math.max(0, count) : 0
  } catch (error) {
    console.error('获取点赞数失败:', error)
    return null
  }
}

export async function toggleRemoteLike(slug, delta) {
  if (!supabase) return null
  try {
    // 通过 Postgres RPC 原子加减，避免“先查再写”的并发覆盖问题。
    const { data, error } = await supabase.rpc('increment_post_like', {
      p_slug: String(slug),
      p_delta: delta,
    })

    if (error) {
      console.error('更新点赞数失败:', error.message)
      return null
    }
    const count = Number(data)
    return Number.isFinite(count) ? Math.max(0, count) : null
  } catch (error) {
    console.error('更新点赞数失败:', error)
    return null
  }
}
