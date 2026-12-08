import { useEffect, useState, type RefObject } from 'react'
import { findReadingAnchor, type ReadingAnchor } from '@/lib/reading'

export function useReadingPosition(contentRef: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<Pick<ReadingAnchor, 'id' | 'questionId'> | null>(null)
  useEffect(() => {
    const content = contentRef.current
    if (!content) return
    const elements = [...content.querySelectorAll<HTMLElement>('[data-reading-anchor]')]
    let anchors: ReadingAnchor[] = []
    let frame = 0
    function update() {
      frame = 0
      const readingLine = window.scrollY + Math.min(160, Math.max(96, window.innerHeight * 0.18))
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const next = atBottom ? anchors.at(-1) : findReadingAnchor(anchors, readingLine)
      if (next) setActive(previous => previous?.id === next.id ? previous : { id: next.id, questionId: next.questionId })
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update) }
    function measure() {
      anchors = elements.map(element => ({ id: element.id, questionId: element.dataset.questionId!, top: element.getBoundingClientRect().top + window.scrollY }))
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(content)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(frame)
    }
  }, [contentRef])
  return active
}
