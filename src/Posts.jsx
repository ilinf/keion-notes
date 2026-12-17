import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Clock3, Copy, Heart, PenLine } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { POSTS } from './data/posts'
import { CATEGORIES } from './useBlog'
import { image } from './images'

function PostInfo({ post }) {
  return (
    <div className="post-info flex flex-wrap items-center">
      <span className="badge" data-category={post.category}>{post.category}</span>
      <time dateTime={post.date}><CalendarDays size={14}/>{post.date}</time>
      <span><Clock3 size={14}/>{post.readTime}</span>
    </div>
  )
}

function PostActions({ post, likes, toggleLike, reading }) {
  const liked = likes.includes(post.id)
  return <div className="post-actions flex items-center">
    <div className="tags flex items-center flex-wrap mr-auto">
      {post.tags.map((tag) => <span key={tag}><span className="hash">#</span>{tag}</span>)}
    </div>
    <button className="like-button inline-flex items-center gap-1.5 relative" aria-label={`${liked ? '取消喜欢' : '喜欢'}：${post.title}`} aria-pressed={liked} onClick={() => toggleLike(post.id)}>
      <Heart size={16} fill={liked ? 'currentColor' : 'none'}/>{post.likes + Number(liked)}
    </button>
    {!reading && <span className="read-more inline-flex items-center gap-1.5" aria-hidden="true">阅读全文<ArrowRight size={15}/></span>}
  </div>
}

export function Filters({ categories, category, onChange, label }) {
  return <div className="filters flex items-center" role="group" aria-label={label}>
    {['全部', ...categories].map((item) => (
      <button key={item} type="button" aria-pressed={item === category} onClick={() => onChange(item)}>{item}</button>
    ))}
  </div>
}

export function PostList({ category, setCategory, ...actions }) {
  const selected = POSTS.filter((post) => category === '全部' || post.category === category)
  return <section aria-label="最新随笔">
    <div className="section-bar flex items-center justify-between">
      <h2 className="section-title"><PenLine />最新随笔</h2>
      <Filters categories={CATEGORIES} category={category} onChange={setCategory} label="按分类筛选随笔" />
    </div>
    <div className="grid list-gap" aria-live="polite">
      {selected.map((post, index) => (
        <article className="panel post-card relative flex" key={post.id}>
          <div className="post-cover overflow-hidden relative shrink-0">
            <img className="absolute inset-0 w-full h-full object-cover" src={image(post.cover)} data-post={post.id} alt="" loading={index < 2 ? 'eager' : 'lazy'} />
          </div>
          <div className="post-copy flex flex-col min-w-0 flex-1">
            <PostInfo post={post} />
            <h3><a href={`#/post/${post.id}`}>{post.title}</a></h3>
            <p className="excerpt line-clamp-2">{post.excerpt}</p>
            <PostActions post={post} {...actions}/>
          </div>
        </article>
      ))}
    </div>
  </section>
}

export function Archive() {
  const [category, setCategory] = useState('全部')
  const selected = POSTS.filter((post) => category === '全部' || post.category === category)
  const months = [...new Set(selected.map((post) => post.date.slice(0, 7)))]
  return <section className="panel padded archive">
    <div className="flex items-center justify-between mb-5">
      <h2 className="section-title"><BookOpen/>文章归档</h2>
      <span className="muted text-sm">共 {selected.length} 篇</span>
    </div>
    <Filters categories={CATEGORIES} category={category} onChange={setCategory} label="按分类筛选归档" />
    {months.map((month) => (
      <section key={month} className="month">
        <h3>{month.slice(0,4)} 年 {Number(month.slice(5))} 月</h3>
        {selected.filter((post) => post.date.startsWith(month)).map((post) => (
          <a className="archive-link flex items-center" key={post.id} href={`#/post/${post.id}`}>
            <time className="muted tabular-nums" dateTime={post.date}>{post.date.slice(5)}</time>
            <span className="flex-1 font-medium">{post.title}</span>
            <span className="badge" data-category={post.category}>{post.category}</span><ChevronRight size={16}/>
          </a>
        ))}
      </section>
    ))}
  </section>
}

function CodeBlock({ lang, code }) {
  const [status, setStatus] = useState('复制')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('已复制')
    } catch { setStatus('请手动选择复制') }
    window.setTimeout(() => setStatus('复制'), 2200)
  }
  return <div className="code-block rounded-xl overflow-hidden">
    <div className="flex items-center justify-between px-5 py-3 text-xs">
      <span>{(lang || 'code').toUpperCase()}</span>
      <button onClick={copy} className="flex items-center gap-1.5">{status === '已复制' ? <Check size={14}/> : <Copy size={14}/>}{status}</button>
    </div>
    <pre className="overflow-x-auto p-5"><code>{code}</code></pre>
  </div>
}

function MarkdownBody({ source }) {
  return <div className="prose">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        pre({ children }) {
          const child = Array.isArray(children) ? children[0] : children
          if (child?.props) {
            const lang = /language-([^\s]+)/.exec(child.props.className || '')?.[1] || ''
            const code = String(child.props.children ?? '').replace(/\n$/, '')
            return <CodeBlock lang={lang} code={code} />
          }
          return <pre>{children}</pre>
        },
      }}
    >
      {source}
    </ReactMarkdown>
  </div>
}

export function Reader({ post, ...actions }) {
  const index = POSTS.indexOf(post)
  return <article className="panel reader padded">
    <a className="text-action" href="#/home"><ArrowLeft size={16}/>返回首页</a>
    <h1>{post.title}</h1>
    <PostInfo post={post} />
    <img className="reader-cover w-full object-cover" src={image(post.cover)} alt=""/>
    <MarkdownBody source={post.body} />
    <PostActions post={post} {...actions} reading />
    <nav className="reading-links flex justify-between gap-6" aria-label="相邻文章">
      {[index - 1, index + 1].map((position, i) => {
        const other = POSTS[position]
        if (!other) return <span key={i}/>
        return <a key={i} href={`#/post/${other.id}`}>
          <span className="flex items-center gap-1 mb-1 muted">{i === 0 ? <><ArrowLeft size={14}/>上一篇</> : <>下一篇<ArrowRight size={14}/></>}</span>
          {other.title}
        </a>
      })}
    </nav>
  </article>
}
