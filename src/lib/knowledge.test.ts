import { describe, expect, it } from 'vitest'
import { categories, questions } from '@/data/questions'
import { filterQuestions } from './knowledge'


describe('问答内容与检索', () => {
  it('知识点 ID 唯一、主题有效且包含问题和答案', () => {
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length)
    for (const question of questions) {
      expect(categories.find(c => c.id === question.category)?.topics).toContain(question.topic)
      expect(question.title.length).toBeGreaterThan(5)
      expect((question.summary ?? question.detail ?? '').length).toBeGreaterThan(15)
      if (question.source) expect(new URL(question.source).protocol).toBe('https:')
      expect(question.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(question.version?.length).toBeGreaterThan(3)
    }
  })
  it('默认显示全部知识点', () => expect(filterQuestions(questions, '')).toHaveLength(questions.length))
  it('不区分大小写，空白分隔的关键词必须全部命中', () => {
    expect(filterQuestions(questions, '  REACT  KEY ').map(q => q.id)).toContain('react-key')
    expect(filterQuestions(questions, 'React 不存在的关键词')).toEqual([])
  })
  it('可以搜索详细解释和常见追问', () => {
    expect(filterQuestions(questions, '242px').map(q => q.id)).toContain('css-box-model')
    expect(filterQuestions(questions, '重置组件状态').map(q => q.id)).toContain('react-key')
  })
  it('现代知识与 AI 新场景可检索，已下架旧题不再显示', () => {
    expect(filterQuestions(questions, 'MCP').map(q => q.id)).toContain('ai-mcp')
    expect(filterQuestions(questions, 'Fragment Refs').map(q => q.id)).toContain('react-fragment-ref')
    expect(filterQuestions(questions, 'tsconfigPaths').map(q => q.id)).toContain('vite-alias')
    expect(questions.some(q => /Vue\.observable|Chrome支持小于12px|Vue中的过滤器/.test(q.title))).toBe(false)
    expect(questions.some(q => /ReactDOM\.render\(|React\.createClass\(/.test(q.detail ?? ''))).toBe(false)
  })
})
