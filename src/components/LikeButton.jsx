import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { usePostLikes } from '../hooks/usePostLikes'

export default function LikeButton({ postId, initialCount = 0, postTitle = '', className = '' }) {
  const { count, liked, loading, submitting, failed, toggleLike } = usePostLikes(postId, initialCount)
  const [bump, setBump] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  function handleClick() {
    if (loading || submitting) return
    toggleLike()
    setBump(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setBump(false), 380)
  }

  return <button
    type="button"
    className={`like-button inline-flex items-center gap-1.5 relative${bump ? ' like-bump' : ''}${className ? ` ${className}` : ''}`}
    aria-label={`${liked ? '取消喜欢' : '喜欢'}：${postTitle}`}
    aria-pressed={liked}
    aria-busy={loading ? 'true' : undefined}
    title={failed ? '同步失败，已恢复为之前的点赞状态，请稍后重试' : undefined}
    disabled={loading || submitting}
    onClick={handleClick}
  >
    <Heart size={16} fill={liked ? 'currentColor' : 'none'} className="like-heart" />
    <span className="like-count tabular-nums">{loading ? '…' : count}</span>
  </button>
}
