import { useState } from 'react'
import { BookOpen, ChevronRight, ExternalLink, Library } from 'lucide-react'
import { SHELF } from './data/shelf'
import { image } from './images'
import { Filters } from './Posts'

const types = [...new Set(SHELF.map((book) => book.type))]
const activeReading = SHELF.filter((book) => ['重温中', '在读', '在追'].includes(book.status))
const current = (activeReading.length ? activeReading : SHELF).slice(0, 3)

export function ReadingNow() {
  return <section className="panel side-panel reading-now">
    <div className="flex items-center justify-between">
      <h2 className="panel-title"><BookOpen/>最近在看</h2>
      <a className="text-action" href="#/shelf">全部书架<ChevronRight size={15}/></a>
    </div>
    {current.length > 0 ? (
      <div className="current-books grid grid-cols-3 gap-3">
        {current.map((book) => <a href={`#/shelf/${encodeURIComponent(book.id)}`} key={book.id} title={book.title}>
          <img src={image(book.cover)} alt="" className="w-full aspect-[.71] object-cover"/>
          <span className="mt-2 block truncate">{book.title}</span>
        </a>)}
      </div>
    ) : (
      <p className="muted text-sm mt-4">书架暂时空空的，去后台添一本最近在看的书吧。</p>
    )}
  </section>
}

export function Bookshelf({ selected }) {
  const [type, setType] = useState('全部')
  const activeType = type === '全部' || types.includes(type) ? type : '全部'
  const visible = SHELF.filter((book) => activeType === '全部' || activeType === book.type)

  return <section className="panel padded shelf">
    <div className="section-bar flex items-center justify-between">
      <h2 className="section-title"><Library/>我的书架</h2>
      {types.length > 0 && <Filters categories={types} category={activeType} onChange={setType} label="筛选书架作品类型" />}
    </div>
    {visible.map((book) => (
      <article key={book.id} id={`book-${book.id}`} className={`book-row flex items-start ${String(selected) === String(book.id) ? 'highlight' : ''}`}>
        <img width="112" height="158" className="book-image shrink-0 object-cover" src={image(book.cover)} alt={book.title + '封面'}/>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-3 justify-between">
            <h3 className="font-bold">{book.title}</h3><span className="badge shrink-0">{book.status}</span>
          </div>
          <div className="muted mt-1 text-[13px]">{book.creator ? `${book.type} · ${book.creator}` : book.type}</div>
          <p>{book.note}</p>
          {book.url && <a className="text-action" href={book.url} target="_blank" rel="noopener noreferrer">作品官网<ExternalLink size={14}/></a>}
        </div>
      </article>
    ))}
    {!visible.length && <p className="muted text-sm py-8 text-center">书架还没有作品哦，可以在 Pages CMS 后台点击「我的书架」新增。</p>}
  </section>
}
