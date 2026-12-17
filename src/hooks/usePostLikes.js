import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchPostLikes,
  getLocalLikedSet,
  remoteLikesEnabled,
  setLocalLiked,
  toggleRemoteLike,
} from '../services/likesService'

function baseCount(initialCount) {
  return Math.max(0, Number(initialCount) || 0)
}

export function usePostLikes(postSlug, initialCount = 0) {
  const slug = String(postSlug)
  const [liked, setLiked] = useState(() => getLocalLikedSet().has(slug))
  const [count, setCount] = useState(() => {
    const base = baseCount(initialCount)
    return remoteLikesEnabled ? base : base + Number(getLocalLikedSet().has(slug))
  })
  const [loading, setLoading] = useState(remoteLikesEnabled)
  const [submitting, setSubmitting] = useState(false)
  const [failed, setFailed] = useState(false)
  const [useRemote, setUseRemote] = useState(remoteLikesEnabled)
  const busyRef = useRef(false)

  useEffect(() => {
    let active = true
    const storedLiked = getLocalLikedSet().has(slug)
    setLiked(storedLiked)
    setFailed(false)
    busyRef.current = false
    setSubmitting(false)

    if (!remoteLikesEnabled) {
      setUseRemote(false)
      setLoading(false)
      setCount(baseCount(initialCount) + Number(storedLiked))
      return () => { active = false }
    }

    setUseRemote(true)
    setLoading(true)
    fetchPostLikes(slug).then((remoteCount) => {
      if (!active) return
      if (remoteCount === null) {
        // 网络或数据库暂不可用：退回本地模式，至少保证按钮还能用。
        setUseRemote(false)
        setCount(baseCount(initialCount) + Number(getLocalLikedSet().has(slug)))
      } else {
        setCount(remoteCount)
      }
      setLoading(false)
    })

    return () => { active = false }
  }, [slug, initialCount])

  // 切回页面时刷新共享计数，能看到其他访客之前的点赞。
  useEffect(() => {
    if (!remoteLikesEnabled) return undefined
    const onFocus = () => {
      if (busyRef.current) return
      fetchPostLikes(slug).then((remoteCount) => {
        if (remoteCount !== null && !busyRef.current) setCount(remoteCount)
      })
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [slug])

  const toggleLike = useCallback(async () => {
    if (busyRef.current || loading) return
    busyRef.current = true
    setSubmitting(true)
    setFailed(false)

    const nextLiked = !liked
    const delta = nextLiked ? 1 : -1
    const previousLiked = liked
    const previousCount = count

    // 乐观更新：界面先响应，失败时再回滚。
    setLiked(nextLiked)
    setCount((prev) => Math.max(0, prev + delta))
    setLocalLiked(slug, nextLiked)

    if (useRemote && remoteLikesEnabled) {
      const confirmed = await toggleRemoteLike(slug, delta)
      if (confirmed === null) {
        setLiked(previousLiked)
        setCount(previousCount)
        setLocalLiked(slug, previousLiked)
        setFailed(true)
      } else {
        setCount(confirmed)
      }
    }

    busyRef.current = false
    setSubmitting(false)
  }, [count, liked, loading, slug, useRemote])

  return { count, liked, loading: loading || submitting, submitting, failed, toggleLike }
}
