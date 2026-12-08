import { useEffect, useMemo, useRef, useState } from 'react'
import { IconMenu2 } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ReadingDirectory } from '@/components/reading-directory'
import { QuestionReader } from '@/components/question-reader'
import { questions } from '@/data/questions'
import { useReadingPosition } from '@/hooks/use-reading-position'
import { resolveReadingHash } from '@/lib/reading'
import { filterQuestions } from '@/lib/knowledge'

export default function App() {
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [invalidAnchor, setInvalidAnchor] = useState(false)
  const contentRef = useRef<HTMLElement>(null)
  const skipMenuFocus = useRef(false)
  const active = useReadingPosition(contentRef)
  const directoryQuestions = useMemo(() => filterQuestions(questions, query), [query])
  const currentQuestion = questions.find(question => question.id === active?.questionId)

  function scrollToAnchor(id: string) {
    const target = document.getElementById(id)
    target?.scrollIntoView({ block: 'start', behavior: 'instant' })
    target?.focus({ preventScroll: true })
  }

  useEffect(() => {
    document.title = '前端问答 · DevNotes'
    document.documentElement.classList.remove('dark')
    let frame = 0
    function restoreAnchor() {
      const id = resolveReadingHash(window.location.hash)
      setInvalidAnchor(!id)
      if (!id) return
      if (window.location.hash && window.location.hash !== `#${id}`) window.history.replaceState(null, '', `#${id}`)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => scrollToAnchor(id))
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const closeMenu = () => { if (desktop.matches) setMenuOpen(false) }
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!desktop.matches) setMenuOpen(true)
        else document.getElementById('desktop-search')?.focus()
      }
    }
    restoreAnchor()
    desktop.addEventListener('change', closeMenu)
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', restoreAnchor)
    window.addEventListener('popstate', restoreAnchor)
    return () => {
      desktop.removeEventListener('change', closeMenu)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', restoreAnchor)
      window.removeEventListener('popstate', restoreAnchor)
      cancelAnimationFrame(frame)
    }
  }, [])

  function navigateTo(id: string) {
    setInvalidAnchor(false)
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
    skipMenuFocus.current = menuOpen
    setMenuOpen(false)
    requestAnimationFrame(() => scrollToAnchor(id))
  }
  const directoryProps = { active, questions: directoryQuestions, query, onQueryChange: setQuery, onNavigate: navigateTo }

  return <div className="reader-shell">
    <a href="#reading-content" className="skip-link" onClick={event => { event.preventDefault(); document.getElementById('reading-content')?.focus() }}>跳转到正文</a>
    <aside className="reader-sidebar"><ReadingDirectory {...directoryProps} searchId="desktop-search" /></aside>
    <header className="mobile-topbar"><Dialog open={menuOpen} onOpenChange={open => { skipMenuFocus.current = false; setMenuOpen(open) }}><DialogTrigger asChild><Button variant="ghost" size="icon" aria-label="打开问题目录"><IconMenu2 /></Button></DialogTrigger><DialogContent className="mobile-directory" onOpenAutoFocus={event => { event.preventDefault(); document.getElementById('mobile-search')?.focus() }} onCloseAutoFocus={event => { if (skipMenuFocus.current) event.preventDefault() }}><DialogTitle className="sr-only">问题目录</DialogTitle><DialogDescription className="sr-only">点击问题跳转到当前页面对应位置。</DialogDescription><ReadingDirectory {...directoryProps} searchId="mobile-search" /></DialogContent></Dialog><span>{currentQuestion?.title ?? '前端问答'}</span></header>
    <main className="reading-main" id="reading-content" tabIndex={-1} ref={contentRef}>
      <h1 className="sr-only">前端问答知识库</h1>
      {invalidAnchor && <p className="notice warning" role="alert">未找到这个锚点，请从左侧目录选择问题。</p>}
      {questions.map(question => <QuestionReader key={question.id} question={question} />)}
    </main>
  </div>
}
