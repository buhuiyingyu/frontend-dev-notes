import { describe, expect, it } from 'vitest'
import { questions } from '@/data/questions'
import { findReadingAnchor, questionSections, resolveReadingHash } from './reading'
import retired from '@/data/reviewed/retired.json'

describe('连续阅读锚点', () => {
  const anchors = [
    { id: 'question-a', questionId: 'a', top: 40 },
    { id: 'question-a-detail', questionId: 'a', top: 300 },
    { id: 'question-b', questionId: 'b', top: 900 },
    { id: 'question-b-summary', questionId: 'b', top: 1100 },
  ]
  it('开头选中第一题，读到下一题时切换，向上滚动能返回', () => {
    expect(findReadingAnchor(anchors, 0)?.questionId).toBe('a')
    expect(findReadingAnchor(anchors, 899)?.id).toBe('question-a-detail')
    expect(findReadingAnchor(anchors, 900)?.questionId).toBe('b')
    expect(findReadingAnchor(anchors, 10000)?.id).toBe('question-b-summary')
    expect(findReadingAnchor(anchors, 100)?.id).toBe('question-a')
    expect(findReadingAnchor([], 100)).toBeNull()
  })
  it('每题的小节锚点唯一，并且只为存在的内容提供目录', () => {
    const ids = questions.flatMap(q => questionSections(q).map(s => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(questionSections({ id: 'minimal', category: 'css', topic: '布局', title: '问题', summary: '简答', tags: [] }).map(s => s.key)).toEqual(['summary'])
  })
  it('识别问题、小节锚点及旧链接', () => {
    expect(resolveReadingHash('#question-react-key')).toBe('question-react-key')
    expect(resolveReadingHash('#question-react-key-detail')).toBe('question-react-key-detail')
    expect(resolveReadingHash('#/?question=react-key')).toBe('question-react-key')
    expect(resolveReadingHash('#/article/css-grid')).toBe('question-css-flex-grid')
    expect(resolveReadingHash('#/category/vue')).toBe('question-vue-ref-reactive')
  })
  it('空链接回到第一题，未知或损坏锚点不跳到错误的问题', () => {
    expect(resolveReadingHash('')).toBe('question-css-box-model')
    expect(resolveReadingHash('#unknown')).toBeNull()
    expect(resolveReadingHash('#/?question=unknown')).toBeNull()
    expect(resolveReadingHash('#%E0%A4%A')).toBeNull()
  })
  it('已合并题的题目、小节和旧查询链接定位到保留的主问题', () => {
    for (const item of retired) {
      const replacement = questions.find(q => q.id === item.replacementId)!
      expect(resolveReadingHash(`#question-${item.id}`)).toBe(`question-${replacement.id}`)
      expect(resolveReadingHash(`#/?question=${item.id}`)).toBe(`question-${replacement.id}`)
      for (const key of ['summary', 'detail', 'pitfall', 'followups', 'source']) {
        const section = questionSections(replacement).find(s => s.key === key)
        expect(resolveReadingHash(`#question-${item.id}-${key}`)).toBe(section?.id ?? `question-${replacement.id}`)
      }
      expect(resolveReadingHash(`#question-${item.id}-unknown`)).toBeNull()
    }
  })
})
