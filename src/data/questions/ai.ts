import type { Question } from '../types'
import { aiChatQuestions } from './ai-chat'
import { aiCanvasQuestions } from './ai-canvas'

export const aiQuestions: Question[] = [
  { id: 'ai-prompt-context', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '辅助编码', title: '如何让 AI 更准确地完成前端开发需求？', tags: ['Prompt', '实践'], legacyArticleId: 'ai-prompt',
    summary: '提供目标、已有上下文、技术约束、输入输出和可验证的验收条件。把模糊的“做得专业”改成具体行为，再用构建和交互测试验证结果。',
    detail: '```text\n目标：为知识库实现搜索。\n技术栈：React 19 + TypeScript。\n行为：搜索问题、简答、标签和详细解释。\n约束：不新增搜索依赖，支持中文与键盘。\n验收：空查询、无结果、组合筛选都正确。\n```\n\n只提供必要的相关上下文。一次任务完成后检查实际变更，而不是把模型的自述当作执行证据。',
    source: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview' },
  { id: 'ai-review-code', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '辅助编码', title: 'AI 生成的代码，应该重点检查哪些地方？', tags: ['代码审查', '工作流'], legacyArticleId: 'ai-prompt',
    summary: '检查是否满足需求、是否真实存在所用 API、异常与边界处理是否完整，再运行类型检查、构建和关键行为测试。涉及权限、数据和外部请求的逻辑重点审查。',
    detail: '验证可以分为三步：\n\n1. 对照输入输出和约束阅读实现。\n2. 对核心分支做测试，特别是空值、失败与并发结果。\n3. 在浏览器中检查键盘、移动端和真实交互。\n\n不为了覆盖率写只重复实现的断言，也不因为代码能编译就认为业务正确。',
    source: 'https://docs.github.com/en/copilot/using-github-copilot/coding-agent/reviewing-a-pull-request-created-by-copilot' },
  { id: 'ai-api-key', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '模型接入', title: '前端接入大模型时，为什么通常需要一个服务端？', tags: ['高频', '密钥安全'],
    summary: '浏览器无法可靠保守模型 API 密钥。服务端负责保存凭证、验证用户权限、限制调用成本、处理上游错误，并把必要结果返回前端。',
    detail: '基本链路是“浏览器 → 自己的后端 → 模型服务”。前端只携带自己应用需要的会话身份，不应收到上游长期密钥。\n\n服务端还应校验请求大小、允许的模型与工具参数。把密钥放进 VITE_ 变量或混淆 JavaScript 都不能解决泄漏问题。',
    source: 'https://vite.dev/guide/env-and-mode.html#env-variables' },
  { id: 'ai-tools', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '模型接入', title: '模型的工具调用，是让模型直接执行代码吗？', tags: ['工具调用', '权限'],
    summary: '通常是模型提出结构化的工具名称和参数，由应用验证后决定是否执行，再把结果反馈给模型。模型输出本身不授予执行权限。',
    detail: '例如模型建议查询某篇笔记，应用仍需验证笔记 ID 和当前用户的读取权限。涉及修改或删除的操作，应按产品规则处理授权和确认。\n\n工具参数需要校验，不要直接拼接成 SQL、shell 命令或未经限制的请求地址。',
    pitfall: '提示词中的限制不能代替服务端的权限检查。检索内容和模型输出都应按不可信输入处理。',
    source: 'https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview' },
  { id: 'ai-stream-chunks', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '流式交互', title: '流式响应中，为什么一个网络 chunk 不等于一条消息？', tags: ['高频', 'Streaming'], legacyArticleId: 'ai-streaming',
    summary: '网络 chunk 是传输片段，不保证对应完整字符、JSON 对象或 SSE 事件。应先流式解码字节，再按协议缓冲并解析完整消息。',
    detail: '```ts\nconst decoder = new TextDecoder()\nconst text = decoder.decode(bytes, { stream: true })\n// 追加到缓冲区，再解析完整事件。\n// 读取结束后，用 decoder.decode() 刷新剩余字节。\n```\n\nSSE 还需要处理事件分隔、跨片段的行以及可能的多行 data 字段。优先使用经过验证的协议实现。',
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams' },
  { id: 'ai-stream-states', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '流式交互', title: 'AI 聊天界面如何处理停止生成、失败和内容安全？', tags: ['交互', '异常处理'], legacyArticleId: 'ai-streaming',
    summary: '区分等待首个片段、生成中、完成、取消和失败。用 AbortController 取消请求，保留已生成内容并标明是否完整；模型输出按不可信内容渲染。',
    detail: '客户端中止连接不一定代表服务端已经停止上游生成，后端需要继续传递取消信号。\n\n不要强制用户随每个 token 滚动，也不要通过 aria-live 朗读每个字符。按段落或完成状态通知更合适。\n\nMarkdown 渲染默认禁用任意 HTML，并限制危险 URL；即使回答看起来像代码，也不能自动执行。',
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
  ...aiChatQuestions,
  ...aiCanvasQuestions,
]
