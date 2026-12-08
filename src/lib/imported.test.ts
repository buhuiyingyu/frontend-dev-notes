import { describe, expect, it } from 'vitest'
import imported from '@/data/imported/web-interview.json'
import manifest from '@/data/imported/web-interview-manifest.json'
import reviewed from '@/data/reviewed/questions.json'
import additions from '@/data/reviewed/additions.json'
import retired from '@/data/reviewed/retired.json'
import { categories, questions } from '@/data/questions'
import { aiQuestions } from '@/data/questions/ai'
import { filterQuestions } from './knowledge'
import { questionSections, resolveReadingHash } from './reading'

describe('web-interview 导入', () => {
  it('导入保留分类的题解，保留原题并避免重复 ID', () => {
    expect(imported).toHaveLength(220)
    expect(imported.some(q => ['applet', 'linux'].includes(q.category))).toBe(false)
    expect(imported).toHaveLength(manifest.count)
    expect(manifest.files).toHaveLength(imported.length)
    expect(questions).toHaveLength(30 + aiQuestions.length + reviewed.length + additions.length)
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length)
    const paths = imported.map(q => decodeURIComponent(new URL(q.source).pathname.split('/docs/')[1]))
    expect(paths.sort()).toEqual(manifest.files.map(path => path.slice(5)).sort())
    for (const question of imported) {
      expect(question.source).toContain(`/blob/${manifest.commit}/`)
      expect(question.detail.trim().length).toBeGreaterThan(100)
      expect(question.sourceLabel).toContain('febobo/web-interview')
    }
  })
  it('目录顺序与正文一致，新增分类可搜索和定位', () => {
    const order = categories.flatMap(category => questions.filter(q => q.category === category.id).map(q => q.id))
    expect(questions.map(q => q.id)).toEqual(order)
    const question = questions.find(q => q.sourceLabel && q.category === 'typescript')!
    expect(filterQuestions(questions, question.title)).toContain(question)
    expect(resolveReadingHash(`#question-${question.id}`)).toBe(`question-${question.id}`)
    expect(questionSections(question).map(section => section.key)).toEqual(['summary', 'detail', 'source'])
  })
  it('每道上游题都明确修订或合并，原始旧答案不进入阅读列表', () => {
    expect([...reviewed.map(q => q.id), ...retired.map(q => q.id)].sort()).toEqual(imported.map(q => q.id).sort())
    for (const item of retired) {
      expect(questions.some(q => q.id === item.id)).toBe(false)
      expect(questions.some(q => q.id === item.replacementId)).toBe(true)
    }
    for (const item of reviewed) {
      expect(item.upstreamSource).toBe(imported.find(q => q.id === item.id)?.source)
      expect(questions.find(q => q.id === item.id)?.detail).toBe(item.detail)
    }
  })
})
