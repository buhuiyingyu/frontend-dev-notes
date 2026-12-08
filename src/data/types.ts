export const categories = [
  { id: 'css', name: 'CSS', color: 'blue', topics: ['基础与层叠', '布局', '响应式与主题', '核心问答', '进阶与实践'] },
  { id: 'javascript', name: 'JavaScript', color: 'amber', topics: ['核心问答', '进阶与实践'] },
  { id: 'es6', name: '现代 JavaScript', color: 'amber', topics: ['核心问答', '进阶与实践'] },
  { id: 'typescript', name: 'TypeScript', color: 'blue', topics: ['核心问答', '进阶与实践'] },
  { id: 'react', name: 'React', color: 'cyan', topics: ['组件与渲染', '状态与 Hooks', 'React 19', '核心问答', '进阶与实践'] },
  { id: 'vue', name: 'Vue', color: 'green', topics: ['响应式', '组件通信', '组合式 API', '核心问答', '进阶与实践'] },
  { id: 'vite', name: 'Vite', color: 'purple', topics: ['开发原理', '配置', '构建部署', '进阶与实践'] },
  { id: 'ai', name: '前端 × AI', color: 'amber', topics: ['辅助编码', '模型接入', '流式交互', '技术选型', 'AI 对话', '无限画布', '场景实战', '进阶与实践'] },
  { id: 'webpack', name: 'Webpack', color: 'sky', topics: ['构建基础', '资源处理', '构建优化', '核心问答', '进阶与实践'] },
  { id: 'http', name: 'HTTP', color: 'blue', topics: ['核心问答', '进阶与实践'] },
  { id: 'nodejs', name: 'Node.js', color: 'green', topics: ['核心问答', '进阶与实践'] },
  { id: 'git', name: 'Git', color: 'amber', topics: ['核心问答', '进阶与实践'] },
  { id: 'algorithm', name: '算法与数据结构', color: 'purple', topics: ['核心问答', '进阶与实践'] },
  { id: 'design', name: '设计模式', color: 'purple', topics: ['核心问答', '进阶与实践'] },
] as const

export type CategoryId = typeof categories[number]['id']

export type Question = {
  id: string
  category: CategoryId
  topic: string
  title: string
  summary?: string
  tags: string[]
  detail?: string
  pitfall?: string
  followups?: string[]
  source?: string
  sourceLabel?: string
  upstreamSource?: string
  reviewedAt?: string
  version?: string
  legacyArticleId?: string
}
