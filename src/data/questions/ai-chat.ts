import type { Question } from '../types'

export const aiChatQuestions: Question[] = [
  {
    id: 'ai-chat-stack', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '技术选型',
    title: '做一个 AI 对话产品，前端通常需要哪些技术？', tags: ['AI 对话', 'React', 'AI SDK', '技术栈'],
    summary: '把技术分为界面、会话状态、流式通信和服务端接入四层。React 负责交互，AI SDK 或自定义流协议管理消息，Markdown 渲染回答；模型密钥、工具执行和会话权限放在服务端。',
    detail: `以“带文件问答的工作助手”为例，可以按以下职责选型：

| 职责 | 可选技术 | 实际用途 |
| --- | --- | --- |
| 页面与组件 | React + TypeScript、shadcn/ui | 会话列表、输入框、附件和工具卡片 |
| 流式消息 | AI SDK 的 useChat / 自定义 Fetch 流 | 发送、增量消息、停止和错误反馈 |
| 回答展示 | react-markdown + remark-gfm | 代码、列表、表格、引用 |
| 状态 | useReducer；复杂共享状态可用 Zustand | 草稿、当前会话、面板开关 |
| 大量历史消息 | TanStack Virtual | 只挂载窗口附近的消息，处理动态高度 |
| 应用后端 | Node.js BFF 或已有业务服务 | 登录校验、模型代理、持久化和工具执行 |

这是按职责拆解的实现方案，不要求把所有库一起装上。已有 SDK 管理的消息不要再复制到另一份全局状态，否则停止、重试时很容易不同步。

先做“单会话发送 → 流式回答 → 取消与失败 → 历史恢复”，再增加附件和工具。Vite 是开发与构建工具，本身不提供生产环境的模型代理接口。`,
    pitfall: '把 API Key 写进 VITE_ 环境变量，或者让浏览器直连数据库保存对话，都会越过应用服务端应负责的边界。',
    followups: ['服务端会话数据和前端输入草稿分别由谁管理？'],
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot', sourceLabel: 'AI SDK · Chatbot',
  },
  {
    id: 'ai-chat-sdk-transport', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: 'useChat 帮我们做了什么？接上任意 SSE 接口就能用吗？', tags: ['AI SDK', 'useChat', '协议'],
    summary: 'useChat 管理 UI 消息和请求状态，并通过 transport 与后端通信。它仍要求前后端协议一致，普通 SSE 文本流不自动等于 AI SDK 的 UI 消息流。',
    detail: `在当前官方接口中，从 @ai-sdk/react 使用 useChat；DefaultChatTransport 可以配置业务接口地址。常用操作包括 sendMessage、stop、regenerate，界面按 messages 中的 parts 渲染。

接入已有后端时先明确响应格式：

1. 后端输出 SDK 支持的 UI message stream，适合文本、工具结果和自定义数据混合展示。
2. 后端只输出文本，采用匹配的文本传输方式，接受其功能范围。
3. 后端协议已经固定，编写适配层或自己管理流，不能只改 Content-Type 就认为兼容。

场景：原来只能逐字显示回答，现在增加“正在检索资料”卡片。应增加有类型的事件或 message part，让卡片和文本各自更新，而不是把状态标记插进回答字符串。

SDK 的请求状态还要与产品状态区分：请求 ready 不表示某个业务任务一定成功。具体接口随 SDK 版本变化，升级时检查迁移说明。`,
    pitfall: 'HTTP 200 只说明连接已建立，流中仍可能出现业务错误；工具卡片也需要自己的失败状态。',
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/stream-protocol', sourceLabel: 'AI SDK · Stream Protocols',
  },
  {
    id: 'ai-chat-message-model', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: 'AI 聊天消息为什么不应该只存 role 和 content？', tags: ['消息模型', '多模态', '状态机'],
    summary: '一条消息可能同时包含文本、图片、引用和多次工具调用。需要稳定的消息 ID、有类型的内容片段，以及独立的请求或运行状态，才能正确更新、持久化和重试。',
    detail: `下面是业务层模型示意，不是某个 SDK 的原样类型：

\`\`\`ts
type Part =
  | { type: 'text'; text: string }
  | { type: 'asset'; assetId: string; mediaType: string }
  | { type: 'tool'; callId: string; state: 'pending' | 'done' | 'error' }
  | { type: 'citation'; sourceId: string; label: string }

type Message = {
  id: string
  conversationId: string
  parentId?: string
  role: 'user' | 'assistant'
  parts: Part[]
  runId?: string
}
\`\`\`

实际场景：一条回答先检索，再输出文字，最后生成一张图片。用 part 的稳定身份更新对应区域；工具使用 callId 关联参数与结果，不靠数组序号猜测。

请求生命周期可放在 run 记录里；UI 消息格式与传给模型的格式可能不同，需要在服务端转换。持久化时保留业务所需片段和版本，不保存短期 loading 动画或文件预览 URL。`,
    pitfall: '用当前时间或随机数作为每次渲染时的 React key，会导致消息组件重新挂载、选中文本丢失。',
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-message-persistence', sourceLabel: 'AI SDK · 消息持久化',
  },
  {
    id: 'ai-chat-transport-choice', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '技术选型',
    title: 'AI 对话什么时候用 Fetch 流、EventSource 或 WebSocket？', tags: ['SSE', 'Fetch', 'WebSocket', '实时通信'],
    summary: '文本问答通常是一次提交后持续接收回答，Fetch 流很适合这类请求；EventSource 适合独立订阅服务端事件；需要频繁双向交换数据时再考虑 WebSocket。SSE 是事件格式，Fetch 也能读取它。',
    detail: `| 场景 | 候选方案 | 需要补充的处理 |
| --- | --- | --- |
| 带 JSON 请求体的一问一答 | POST + Fetch ReadableStream | 增量解码、协议解析、取消 |
| 订阅后台生成任务进度 | EventSource 或 Fetch SSE | 鉴权、事件游标、断线恢复 |
| 双向语音或高频协作事件 | WebSocket；媒体场景也可评估 WebRTC | 连接生命周期、心跳、拥塞与重连 |

原生 EventSource 使用 URL 建立连接，不提供任意请求体和自定义请求头配置；同源 Cookie 鉴权与跨域凭据需要按部署方式设计。Fetch 可使用 POST 和自定义头，但不会自动替你完成 SSE 重连和事件解析。

实际场景：用户发消息用 POST /runs，后台任务持续运行；页面另行订阅 runId 的事件。这样关闭订阅和停止任务就能表达成两个不同操作。

网关缓冲、压缩和超时也会影响流式体验。先确认数据确实逐段到达浏览器，再排查 React 渲染。`,
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events', sourceLabel: 'MDN · Server-sent events',
  },
  {
    id: 'ai-chat-request-isolation', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '切换会话或重新生成时，如何避免旧回答串到新会话？', tags: ['并发', '竞态', 'requestId', '取消'],
    summary: '把每次生成绑定到 conversationId、runId 和目标消息。取消网络请求只是第一步，处理回调时还要检查它是否属于当前有效运行，失效结果不能继续更新当前界面。',
    detail: `场景：A 会话仍在回答，用户切到 B；此时 A 的一个已排队回调才执行。只写“把 token 加到最后一条消息”就会污染 B。

下面是单个可见会话的隔离思路；appendDelta 表示更新指定消息的业务操作：

\`\`\`ts
let activeRun = 0

function beginRun(conversationId: string, messageId: string) {
  const version = ++activeRun
  return (event: { conversationId: string; text: string }) => {
    if (version !== activeRun) return
    if (event.conversationId !== conversationId) return
    appendDelta(conversationId, messageId, event.text)
  }
}

function invalidateRun() {
  activeRun += 1
}
\`\`\`

在 React 中把这一代次放在 ref 或会话 store 中；切换、停止、重试、卸载时使旧代次失效。若产品允许后台多会话生成，就按会话保存各自的 run，而不是用一个全局取消开关。

服务端也应使用运行 ID 和幂等键，避免重复点击造成两次有成本的生成。`,
    pitfall: 'abort 后已经进入 JavaScript 队列的回调仍可能执行；前端丢弃结果也不等于服务端停止计费。',
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController', sourceLabel: 'MDN · AbortController',
  },
  {
    id: 'ai-chat-scroll-history', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '聊天界面如何自动滚动，又不打断用户阅读历史？', tags: ['滚动锚定', '虚拟列表', '动态高度'],
    summary: '只有用户原本接近底部时才跟随新增内容；向上阅读后暂停自动跟随，提供回到底部入口。长历史可采用虚拟列表，但要处理流式文本、图片和代码块带来的高度变化。',
    detail: `可用下面的距离判断是否处于底部附近，阈值由产品体验确定：

\`\`\`ts
const distance = el.scrollHeight - el.clientHeight - el.scrollTop
const nearBottom = distance < 80
\`\`\`

在追加内容前记录跟随意图，DOM 更新后再滚动。不要每个 token 都无条件 scrollIntoView，也不要因为“自己触发的滚动”意外退出跟随模式。

实际场景：向上加载更早消息时，记录第一条可见消息 ID 和它到容器顶部的偏移，插入后恢复这个视觉锚点。只有没有其他高度变化时，简单使用 scrollHeight 差值才足够。

消息很多时可用 TanStack Virtual，并按真实内容测量动态高度；给图片预留尺寸。虚拟化只减少 DOM 数量，不会自动解决加载顺序、焦点、浏览器查找或屏幕阅读器语义。`,
    followups: ['用户正在选中回答中的一段文字时，还应该继续自动滚动吗？'],
    source: 'https://tanstack.com/virtual/latest/docs/introduction', sourceLabel: 'TanStack Virtual · 官方文档',
  },
  {
    id: 'ai-chat-markdown-render', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '流式 Markdown 为什么会卡顿或闪烁？如何优化？', tags: ['Markdown', '增量渲染', 'XSS', '性能'],
    summary: '模型片段可能截断代码围栏、链接和表格，且每个 token 都解析全部历史会放大成本。保留已完成消息的稳定渲染，只合并更新正在生成的区域，并始终按不可信内容处理输出。',
    detail: `一个实用的分层方案：

1. 协议层先合并完整的文本增量，不能直接把原始网络字节交给 Markdown。
2. 展示层按动画帧或短时间窗口批量更新，例如约 30～60ms；结束、失败和取消时及时刷新剩余缓冲。
3. 已完成消息使用 memo 和稳定 props；代码高亮、数学排版等重工作可以在块稳定后再做。
4. 未闭合的围栏先展示为临时代码块或纯文本，避免错误的 DOM 大幅抖动。

实际场景：模型在回答里输出“完整 HTML 页面”。在聊天区把它当代码展示；若产品提供预览，应使用受限制的独立沙箱，并明确控制网络和脚本能力。

react-markdown 默认不执行原始 HTML；增加插件或自定义组件会改变安全边界。若确实允许 HTML，需要额外清洗，并限制链接协议和图片来源。`,
    pitfall: '用 dangerouslySetInnerHTML 直接插入模型输出，或把所有协议事件都当成文本，会同时带来安全和显示问题。',
    source: 'https://github.com/remarkjs/react-markdown#security', sourceLabel: 'react-markdown · 安全说明',
  },
  {
    id: 'ai-chat-history-branches', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '编辑旧消息、重新生成回答，聊天记录该如何存储？', tags: ['历史记录', '分支', '持久化'],
    summary: '编辑旧消息和重新生成通常会形成新的对话分支。使用稳定消息 ID、parentId 和当前分支路径，可保留旧回答；服务端根据选定路径构建模型上下文，而不是把所有分支一起发送。',
    detail: `例如原来是 U1 → A1 → U2 → A2，用户修改 U2 后产生 U2b → A2b。A1 是共同祖先，界面只展开用户选择的一条路径。

一种实现步骤：

1. 草稿编辑在本地进行，提交后生成新消息 ID，保留原消息。
2. 新运行记录指向父消息和目标分支；流式事件只写入该运行对应的回答。
3. 服务端按权限读取祖先消息，校验内容片段后转换为模型输入。
4. 对长会话采用摘要、裁剪或检索，但完整历史仍可供用户查看。

不是每个产品都需要分支树：简单客服可以选择“编辑后截断后续消息”，但应明确展示影响并在服务端保持一致。

实际场景：刷新页面恢复到用户上次查看的分支；不能仅靠数组下标恢复，因为分页、删消息和重试都会改变下标。`,
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-message-persistence', sourceLabel: 'AI SDK · 消息持久化；分支为业务设计示例',
  },
  {
    id: 'ai-chat-resume-run', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '刷新或断网后如何继续接收回答？恢复和重试有什么区别？', tags: ['断线恢复', '幂等', '任务生命周期'],
    summary: '恢复是继续订阅同一个运行，重试是启动新的运行。需要服务端保存运行状态和可重放事件；只有前端重新建立连接，并不能保证回答从正确的位置续上。',
    detail: `可为业务事件定义 runId、单调递增的 seq 和类型。重连时携带已处理的游标，服务端重放缺失事件；客户端按序号去重。若游标过期，返回完整快照和新的订阅位置。

产品应明确三种行为：

| 行为 | 含义 |
| --- | --- |
| 关闭页面或暂时离线 | 断开订阅，是否继续生成由产品决定 |
| 停止生成 | 显式请求取消服务端运行，并保存已有片段 |
| 重新生成 | 创建新 runId，旧运行结果不会覆盖新结果 |

AI SDK 提供恢复流的相关接口，但需要配套服务端存储和运行机制。在可恢复流方案中，客户端 stop 导致的连接中止不能单独代表任务已经取消。

实际场景：手机锁屏十秒后返回，应优先查询已有运行状态，不自动再付费生成一份同样的回答。`,
    pitfall: '对网络超时无限自动重试，可能产生重复回答、重复工具动作和额外成本。',
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams', sourceLabel: 'AI SDK · 可恢复流',
  },
  {
    id: 'ai-chat-rag-citations', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: '知识库 AI 问答中，前端如何展示检索过程和可信引用？', tags: ['RAG', '引用', '知识库', '场景'],
    summary: '前端展示检索状态、答案和来源片段；服务端负责有权限的检索与模型调用。引用应由真实检索结果中的 sourceId 关联，不依赖模型随意生成一个看似正确的网址。',
    detail: `场景：用户问“我们的前端项目如何发版”。一种交互流程是：

1. 显示“检索发布文档”，接收结构化的检索状态。
2. 回答流与 source 数据分别传输；source 包含文档 ID、标题、片段和版本。
3. 点击 [1] 引用时打开对应文档位置，并展示实际命中的原文片段。
4. 无证据时明确提示未找到相关内容，允许用户继续补充信息。

可通过 SDK 自定义数据部分或自有类型事件传输引用信息。已删除、越权或版本失效的文档需要单独的展示状态；检索权限必须在服务端过滤，不能先把全量文档发给浏览器再隐藏。

引用存在只说明能追溯出处，并不保证模型对原文的解读正确。验收时检查回答中的具体结论是否真正得到引用片段支持。`,
    followups: ['同名文档有多个版本时，引用应该定位到哪一个版本？'],
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data', sourceLabel: 'AI SDK · 自定义流式数据；RAG 为应用方案',
  },
  {
    id: 'ai-chat-file-input', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: 'AI 对话上传图片、PDF 时，前端和服务端分别负责什么？', tags: ['多模态', '附件', '上传', 'PDF'],
    summary: '前端负责选择、预览、进度和可恢复的交互；服务端负责文件验证、权限、存储与模型支持检查。把上传状态和消息发送状态分开，避免模型收到尚未完成上传的附件。',
    detail: `可将附件状态设计为 selected → uploading → ready / failed。发送时只引用 ready 的 assetId，服务端再解析到有访问权限的资源。

实际场景：用户上传产品截图，要求 AI 生成页面建议。浏览器可压缩预览图，但用于文字识别的原图要按清晰度需求处理，不能无条件压得很小。

需要留意：

- accept、扩展名和前端大小检查用于体验，服务端仍需验证真实格式、大小与所属用户。
- object URL 只是当前页面预览地址，不能当作持久化资源；不再使用时释放。
- PDF 可能需要文本提取或页面图像转换，是否可直接提交取决于模型和接入方式。
- 附件是独立资源，长期消息中存资源 ID；短期签名 URL 到期后由服务端重新授权获取。
- 不让服务端任意抓取用户给出的内部网 URL；文件下载入口也要受约束。`,
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot', sourceLabel: 'AI SDK · 文件输入',
  },
  {
    id: 'ai-chat-tool-cards', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: 'AI 对话',
    title: '如何把 AI 工具调用做成可交互的任务卡片？', tags: ['Tool Calling', '工具卡片', '确认', '结构化输出'],
    summary: '按工具调用 ID 和状态渲染卡片，区分参数生成、等待批准、执行、成功和失败。前端负责展示与提交选择；工具权限、参数验证和最终执行结果以服务端为准。',
    detail: `场景：AI 建议“把选中的五张便签归类”。卡片展示目标便签、拟新增分组、是否移动位置，再按产品规则提供应用或取消。

实现上先将工具名称映射到受支持的组件，而不是让模型返回任意组件名或可执行 JSX。结构化参数通过 schema 校验；未知工具使用通用状态卡片。

同一 toolCallId 的输入、批准状态和结果要更新同一张卡片。按钮点击后进入提交中状态，服务端按调用 ID 去重；页面刷新后重新查询结果，不能仅因为按钮点过就显示成功。

AI SDK 的 typed tool parts 可携带输入、输出、错误和批准状态；具体类型按所用版本实现完整分支。对于删除、发布等操作，批准应绑定到那次实际参数，不能拿先前一次批准执行新的目标。

如果结果包含表格、图表或表单，使用带版本的组件 Schema 与白名单渲染器：type 决定允许的组件，props 只接受校验后的数据。禁止把模型返回的 JSX/HTML 直接执行。未知组件显示可读文本降级；按钮操作必须再次经过服务端授权。表格行数、图表数据量和嵌套深度都设上限，避免一段输出耗尽页面资源。`,
    pitfall: '模型说“已完成”不等于工具执行成功；成功提示必须来自真实执行结果。',
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage', sourceLabel: 'AI SDK · 工具调用 UI',
  },
  {
    id: 'ai-chat-observability', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: 'AI 对话体验怎么验收？除了接口成功率还要测什么？', tags: ['性能指标', '测试', 'TTFT', '场景'],
    summary: '同时观察首个可见文本耗时、完整回答耗时、渲染延迟、取消效果和恢复成功率。用可控的模拟流测试前端异常，再用真实服务验证网络与模型链路。',
    detail: `从用户按下发送开始埋点，将服务端首个 token 与前端首段可见内容分开记录：慢可能出在排队、检索、网络缓冲或渲染，而不一定是模型本身。

可用 performance.mark / measure 记录前端阶段，后端使用同一个 requestId 关联追踪。不要把 token 数、字符数和网络片段数混为一谈。

建议覆盖以下实际场景：

- UTF-8 字符被切在不同片段、代码围栏只到一半、空回答。
- 首个片段前就取消、回答中途断网、刷新后恢复。
- 连点发送、切会话、重试后旧回调才返回。
- 超长回答、低性能手机、用户正向上阅读。
- 工具失败、附件过期、引用文档无权限。

不要在日志中默认记录完整私密对话；记录运行 ID、时序、大小和错误分类通常更利于定位问题。性能目标应在目标设备和网络条件下实测。

模型或提示词升级前，固定一组实际任务与边界样本，记录模型版本、提示词版本、知识库快照和工具配置。比较引用是否真实支持结论、检索召回、工具完成率、格式通过率、首片延迟和成本，不只比较接口成功率。规则检查配合抽样人工复核；模型评审本身也有偏差。把提示注入、无答案、冲突引用和取消重试纳入回归集；测试用假流覆盖重复、乱序、断开和终态事件，避免每次回归都调用付费模型。`,
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/mark', sourceLabel: 'MDN · Performance.mark',
  },
]
