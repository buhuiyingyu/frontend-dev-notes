import { IconExternalLink } from '@tabler/icons-react'
import { memo } from 'react'
import Markdown from '@/components/markdown'
import { categories, type Question } from '@/data/questions'
import { questionAnchor, questionSections } from '@/lib/reading'

type Props = {
  question: Question
}

export const QuestionReader = memo(function QuestionReader({ question }: Props) {
  const category = categories.find(category => category.id === question.category)!
  return <article id={questionAnchor(question.id)} data-reading-anchor data-question-id={question.id} className="reading-question" aria-labelledby={`title-${question.id}`} tabIndex={-1}>
    <div className="question-meta"><span>{category.name}</span><span>/</span><span>{question.topic}</span></div>
    <h2 id={`title-${question.id}`}>{question.title}</h2>
    {questionSections(question).map(section => <section className={`reading-section section-${section.key}`} key={section.id} aria-labelledby={section.id}>
      <h3 id={section.id} tabIndex={-1} data-reading-anchor data-question-id={question.id}>{section.label}</h3>
      {section.key === 'summary' && <p>{question.summary}</p>}
      {section.key === 'detail' && <Markdown content={question.detail!} />}
      {section.key === 'pitfall' && <p>{question.pitfall}</p>}
      {section.key === 'followups' && <ul>{question.followups!.map(item => <li key={item}>{item}</li>)}</ul>}
      {section.key === 'source' && <a className="source-link" href={question.source} target="_blank" rel="noreferrer">{question.sourceLabel ?? `${category.name} 官方文档`} <IconExternalLink size={15} aria-hidden="true" /></a>}
      {section.key === 'source' && question.upstreamSource && <p><a className="source-link" href={question.upstreamSource} target="_blank" rel="noreferrer">原题来源 · febobo/web-interview（答案已修订）<IconExternalLink size={15} aria-hidden="true" /></a></p>}
      {section.key === 'source' && question.reviewedAt && <p className="review-meta">适用：{question.version} · 核对：<time dateTime={question.reviewedAt}>{question.reviewedAt}</time></p>}
    </section>)}
  </article>
})
