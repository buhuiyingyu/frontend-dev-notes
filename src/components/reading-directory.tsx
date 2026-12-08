import { useEffect, useRef } from 'react'
import { IconChevronDown, IconSearch, IconX } from '@tabler/icons-react'
import { categories, questions as allQuestions, type Question } from '@/data/questions'
import { questionAnchor, type ReadingAnchor } from '@/lib/reading'
import { Button } from '@/components/ui/button'

type Props = {
  active: Pick<ReadingAnchor, 'id' | 'questionId'> | null
  questions: Question[]
  query: string
  onQueryChange: (query: string) => void
  onNavigate: (id: string) => void
  searchId: string
}

export function ReadingDirectory({ active, questions, query, onQueryChange, onNavigate, searchId }: Props) {
  const listRef = useRef<HTMLElement>(null)
  const activeCategory = allQuestions.find(question => question.id === active?.questionId)?.category
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    if (query.trim()) {
      list.querySelectorAll<HTMLDetailsElement>('details').forEach(group => { group.open = true })
    } else {
      const group = list.querySelector<HTMLDetailsElement>(`[data-category="${activeCategory}"]`)
      if (group) group.open = true
    }
  }, [activeCategory, query])
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>(`[data-nav-question="${active?.questionId}"]`)
    if (!list || !link) return
    const group = link.closest('details')
    const target = group && !group.open ? group.querySelector('summary')! : link
    const bounds = list.getBoundingClientRect()
    const item = target.getBoundingClientRect()
    // 只滚动目录自己的容器，避免跟随高亮时带动正文跳动。
    if (item.top < bounds.top + 16) list.scrollTop += item.top - bounds.top - 16
    else if (item.bottom > bounds.bottom - 16) list.scrollTop += item.bottom - bounds.bottom + 16
  }, [active, questions])
  const searching = Boolean(query.trim())

  return <div className="directory">
    <div className="directory-header">
      <a className="brand" href={`#${questionAnchor('css-box-model')}`} onClick={event => { event.preventDefault(); onNavigate(questionAnchor('css-box-model')) }}><span>DevNotes</span><small>前端问答</small></a>
      <div className="directory-search"><IconSearch size={17} aria-hidden="true" /><input id={searchId} aria-label="搜索问题目录" placeholder="搜索问题或答案…" value={query} onChange={event => onQueryChange(event.target.value)} />{query && <Button size="icon" variant="ghost" aria-label="清空目录搜索" onClick={() => onQueryChange('')}><IconX size={15} /></Button>}</div>
      {searching && <p className="search-caption" role="status">找到 {questions.length} 题，正文仍保留全部知识。</p>}
    </div>
    <nav className="directory-list" ref={listRef} aria-label="问题目录">
      {categories.map((category, index) => {
        const group = questions.filter(q => q.category === category.id)
        if (!group.length) return null
        return <details className="directory-group" key={category.id} data-category={category.id} open><summary className="directory-category">{index + 1}. {category.name} 系列<span>{group.length}</span><IconChevronDown className="category-chevron" size={16} aria-hidden="true" /></summary>
          <ul>{group.map(question => <li key={question.id} className={active?.questionId === question.id ? 'current-question' : ''}>
            <a className="directory-question" data-nav-question={question.id} data-nav-anchor={questionAnchor(question.id)} aria-current={active?.questionId === question.id ? 'location' : undefined} href={`#${questionAnchor(question.id)}`} onClick={event => { event.preventDefault(); onNavigate(questionAnchor(question.id)) }}>{question.title}</a>
          </li>)}</ul>
        </details>
      })}
      {!questions.length && <div className="directory-empty"><p>没有找到匹配的问题。</p><button onClick={() => onQueryChange('')}>清空搜索</button></div>}
    </nav>
  </div>
}
