import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { usePostLikes } from '../hooks/usePostLikes'
import { image } from '../images'

export default function LikeButton({ postId, themeId, initialCount = 0, postTitle = '', className = '' }) {
  const { count, liked, loading, submitting, failed, toggleLike } = usePostLikes(postId, initialCount)
  const [bump, setBump] = useState(false)
  const [chibiTheme, setChibiTheme] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    setChibiTheme(null)
    return () => window.clearTimeout(timerRef.current)
  }, [themeId])

  function handleClick() {
    if (loading || submitting) return
    toggleLike()
    setBump(true)
    // 仅本次主动点赞展示贴纸，恢复历史点赞或取消失败时不触发。
    window.clearTimeout(timerRef.current)
    setChibiTheme(liked ? null : themeId)
    if (!liked) timerRef.current = window.setTimeout(() => setChibiTheme(null), 1100)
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
    <span className="relative inline-flex shrink-0" aria-hidden="true">
      <Heart size={16} fill={liked ? 'currentColor' : 'none'} className="like-heart" onAnimationEnd={() => setBump(false)} />
      <img key={themeId} className="like-chibi" src={image(`like-${themeId}`)}
        alt="" draggable="false" hidden={!liked || chibiTheme !== themeId} />
    </span>
    <span className="like-count tabular-nums">{loading ? '…' : count}</span>
  </button>
}
