import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { questions } from '@/data/questions'

function example(title: string) {
  const question = questions.find(q => q.title.includes(title))
  const code = question?.detail?.match(/```js\n([\s\S]*?)\n```/)?.[1]
  if (!code) throw new Error(`缺少可验证示例：${title}`)
  return code
}

describe('题解中的纯 JavaScript 示例', () => {
  it.each([
    ['冒泡排序', 'bubbleSort'], ['选择排序', 'selectionSort'],
    ['插入排序', 'insertionSort'], ['归并排序', 'mergeSort'], ['快速排序', 'quickSort'],
  ])('%s 能处理空数组、重复值和正逆序', (title, name) => {
    const code = example(title)
    for (const input of [[], [1], [3, -1, 3, 0], [1, 2, 3], [3, 2, 1]]) {
      const result = runInNewContext(`${code}\n${name}(input)`, { input: [...input] }, { timeout: 1000 })
      expect(Array.from(result)).toEqual([...input].sort((a, b) => a - b))
    }
  })
  it('二分下界覆盖重复值、不存在值和区间末端', () => {
    const code = example('二分查找')
    for (const [input, value, expected] of [
      [[], 1, 0], [[1, 2, 2, 4], 2, 1], [[1, 2, 2, 4], 3, 3], [[1, 2], 9, 2],
    ] as const) {
      expect(runInNewContext(`${code}\nlowerBound(input, value)`, { input: [...input], value }, { timeout: 1000 })).toBe(expected)
    }
  })
  it('LRU 命中刷新顺序、更新键不误删，非法容量被拒绝', () => {
    const code = example('有容量上限的 LRU')
    const result = runInNewContext(`${code}
      const cache = new LRU(2)
      cache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3)
      const removedB = cache.get('b') === undefined
      cache.set('a', 4)
      const updated = cache.get('a') === 4 && cache.get('c') === 3
      let rejected = false
      try { new LRU(0) } catch { rejected = true }
      [removedB, updated, rejected]
    `, {}, { timeout: 1000 })
    expect(Array.from(result)).toEqual([true, true, true])
  })
})
