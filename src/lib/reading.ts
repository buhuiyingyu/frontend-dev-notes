import { questions } from '@/data/questions'
import type { Question } from '@/data/types'
import retired from '@/data/reviewed/retired.json'

export type ReadingAnchor = { id: string; questionId: string; top: number }
export const questionAnchor = (id: string) => `question-${id}`

export function questionSections(question: Question) {
  return [
    { key: 'summary', label: '简答', show: Boolean(question.summary) },
    { key: 'detail', label: question.summary ? '深入理解' : '解答', show: Boolean(question.detail) },
    { key: 'pitfall', label: '易错点', show: Boolean(question.pitfall) },
    { key: 'followups', label: '常见追问', show: Boolean(question.followups?.length) },
    { key: 'source', label: '参考文档', show: Boolean(question.source) },
  ].filter(section => section.show).map(section => ({ ...section, id: `${questionAnchor(question.id)}-${section.key}` }))
}

export function findReadingAnchor(anchors: ReadingAnchor[], position: number) {
  if (!anchors.length) return null
  let low = 0
  let high = anchors.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (anchors[middle].top <= position) low = middle
    else high = middle - 1
  }
  return anchors[low]
}

export function resolveReadingHash(hash: string) {
  if (!hash || hash === '#' || hash === '#/' || hash === '#/knowledge') return questionAnchor(questions[0].id)
  let value: string
  try { value = decodeURIComponent(hash.slice(1)) } catch { return null }
  const valid = questions.flatMap(q => [questionAnchor(q.id), ...questionSections(q).map(s => s.id)])
  if (valid.includes(value)) return value
  for (const item of retired) {
    const oldAnchor = questionAnchor(item.id)
    const suffix = value.slice(oldAnchor.length)
    if (value !== oldAnchor && !(value.startsWith(oldAnchor) && ['-summary', '-detail', '-pitfall', '-followups', '-source'].includes(suffix))) continue
    const replacement = questionAnchor(item.replacementId)
    return valid.includes(`${replacement}${suffix}`) ? `${replacement}${suffix}` : replacement
  }
  const [path, search = ''] = hash.slice(1).split('?')
  const params = new URLSearchParams(search)
  const question = params.get('question')
    ? questions.find(q => q.id === (retired.find(item => item.id === params.get('question'))?.replacementId ?? params.get('question')))
    : path.startsWith('/article/')
      ? questions.find(q => q.legacyArticleId === path.split('/')[2])
      : questions.find(q => q.category === (params.get('category') ?? path.split('/category/')[1]))
  if (question) return questionAnchor(question.id)
  if (params.has('question') || path.startsWith('/article/') || params.has('category') || path.startsWith('/category/')) return null
  return path === '/' || path === '/bookmarks' ? questionAnchor(questions[0].id) : null
}
