import { useState } from 'react'
import { BookOpen, ChevronRight, ExternalLink, Library } from 'lucide-react'
import { SHELF } from './data/shelf'
import { image } from './images'
import { Filters } from './Posts'

const types = [...new Set(SHELF.map((book) => book.type))]
const current = SHELF.filter((book) => ['重温中', '在读', '在追'].includes(book.status)).slice(0, 3)

export function ReadingNow() {
  return <section className="panel side-panel reading-now">
    <div className="flex items-center justify-between">
      <h2 className="panel-title"><BookOpen/>最近在看</h2>
      <a className="text-action" href="#/shelf">全部书架<ChevronRight size={15}/></a>
    </div>
    <div className="current-books grid grid-cols-3 gap-3">
      {current.map((book) => <a href={`#/shelf/${book.id}`} key={book.id} title={book.title}>
        <img src={image(`shelf-${book.id}`)} alt="" className="w-full aspect-[.71] object-cover"/>
        <span className="mt-2 block truncate">{book.title}</span>
      </a>)}
    </div>
  </section>
}

export function Bookshelf({ selected }) {
  const [type, setType] = useState('全部')
  return <section className="panel padded shelf">
    <div className="section-bar flex items-center justify-between">
      <h2 className="section-title"><Library/>我的书架</h2>
      <Filters categories={types} category={type} onChange={setType} label="筛选书架作品类型" />
    </div>
    {SHELF.filter((book) => type === '全部' || type === book.type).map((book) => (
      <article key={book.id} id={`book-${book.id}`} className={`book-row flex items-start ${selected === book.id ? 'highlight' : ''}`}>
        <img width="112" height="158" className="book-image shrink-0 object-cover" src={image(`shelf-${book.id}`)} alt={book.title + '封面'}/>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-3 justify-between">
            <h3 className="font-bold">{book.title}</h3><span className="badge shrink-0">{book.status}</span>
          </div>
          <div className="muted mt-1 text-[13px]">{book.type} · {book.creator}</div>
          <p>{book.note}</p>
          <a className="text-action" href={book.url} target="_blank" rel="noopener noreferrer">作品官网<ExternalLink size={14}/></a>
        </div>
      </article>
    ))}
  </section>
}
