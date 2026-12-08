import { categories, type Question } from '@/data/questions'

export function filterQuestions(items: Question[], query: string) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.length) return items
  return items.filter(question => {
    const category = categories.find(category => category.id === question.category)
    const text = [question.title, question.summary, question.topic, question.category, category?.name, ...question.tags, question.detail, question.pitfall, ...(question.followups ?? [])].join(' ').toLocaleLowerCase()
    return terms.every(term => text.includes(term))
  })
}
