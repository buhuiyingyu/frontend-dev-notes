import type { Question } from '../types'

export const aiCanvasQuestions: Question[] = [
  {
    id: 'ai-canvas-stack', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '技术选型',
    title: 'AI 无限画布该选 React Flow、tldraw 还是 Canvas / WebGL？', tags: ['无限画布', 'React Flow', 'tldraw', 'Konva', '选型'],
    summary: '先看用户操作的主要对象：节点连线工作流优先评估 React Flow，自由白板评估 tldraw，定制图形渲染可评估 Konva 或 WebGL。无限画布是坐标与视口模型，不代表必须使用 HTML canvas。',
    detail: `| 实际场景 | 候选方案 | 需要自己负责的部分 |
| --- | --- | --- |
| 提示词 → 模型 → 图片的节点工作流 | React Flow | 节点业务、执行调度、输入输出校验 |
| 便签、手绘、图片组成的创意白板 | tldraw | 自定义形状、AI 操作、资产与权限 |
| 海报编辑、图形变换 | Konva / react-konva 等 | 文档模型、历史记录、文本编辑体验 |
| 大量简单图元或复杂视觉效果 | WebGL 渲染方案 | 拾取、文字、可访问性和编辑 UI |

这是按交互形态作出的选型判断。React Flow 能把表单等 React 内容放进节点；tldraw 提供白板编辑器能力。二者都不自动提供模型任务系统。

先拿真实数据做小样：几百个富文本节点与几万个简单点是完全不同的负载。检查缩放后的文字清晰度、输入框焦点、触屏、导出和当前 SDK 许可，再决定是否重写底层渲染。`,
    source: 'https://reactflow.dev/learn/concepts/the-viewport', sourceLabel: 'React Flow · 视口；选型为场景分析',
  },
  {
    id: 'ai-canvas-document-state', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '无限画布如何区分文档数据、视口状态和 AI 任务状态？', tags: ['数据模型', '状态管理', '节点', '资产'],
    summary: '节点、连线和资源引用属于可保存的文档；缩放、平移、选择和悬停属于编辑会话；生成进度属于运行状态。分开存储能避免拖动画布触发文档保存，也避免把临时加载状态当成长期内容。',
    detail: `一个业务模型示意：

\`\`\`ts
type Board = {
  id: string
  schemaVersion: number
  revision: number
  nodes: Record<string, {
    id: string
    x: number
    y: number
    assetId?: string
    text?: string
  }>
  edges: { id: string; source: string; target: string }[]
}
type Viewport = { x: number; y: number; zoom: number }
type Run = { id: string; nodeId: string; inputVersion: number }
\`\`\`

实际场景：用户把视口缩小到 30%，另一位协作者不应该被强制切到同一个位置；但移动某个节点通常应同步给其他人。

大图片使用 assetId 关联文件服务，不把 base64 复制进每个节点。引用节点使用稳定 ID，删除节点时同步处理悬空连线。tldraw 的 document / session / presence 区分可以作为这种建模的参考。`,
    source: 'https://tldraw.dev/sdk-features/store', sourceLabel: 'tldraw · Store 与记录作用域',
  },
  {
    id: 'ai-canvas-coordinates', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '无限画布的屏幕坐标和世界坐标如何转换？', tags: ['坐标转换', '缩放', '平移', 'screenToFlowPosition'],
    summary: '节点保存在世界坐标中，鼠标事件提供屏幕坐标。先减去容器在屏幕中的位置，再逆向应用视口平移和缩放，才能把拖入的卡片放在指针实际指向的位置。',
    detail: `假设容器没有额外旋转或 CSS 变换，视口平移量以屏幕像素表示，变换为 screen = world × zoom + pan：

\`\`\`ts
const rect = container.getBoundingClientRect()
const localX = event.clientX - rect.left
const localY = event.clientY - rect.top
const worldX = (localX - viewport.x) / viewport.zoom
const worldY = (localY - viewport.y) / viewport.zoom

// 围绕鼠标位置缩放，保持该世界点仍在鼠标下方
const nextX = localX - worldX * nextZoom
const nextY = localY - worldY * nextZoom
\`\`\`

实际场景：从聊天侧栏拖一段回答到画布。保存 worldX / worldY，不能保存 clientX / clientY，否则侧栏宽度或缩放变化后位置就错了。

使用 React Flow 时优先调用 screenToFlowPosition，并按其约定传 client 坐标，避免重复减容器偏移。Canvas backing store 的 devicePixelRatio 是像素密度问题，应与逻辑坐标和 zoom 分开处理。`,
    pitfall: '嵌套变换、边框或父级缩放存在时，简单公式可能不够，应使用矩阵逆变换或编辑器提供的坐标 API。',
    source: 'https://reactflow.dev/api-reference/types/react-flow-instance', sourceLabel: 'React Flow · screenToFlowPosition',
  },
  {
    id: 'ai-canvas-pointer-gestures', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '画布拖拽、框选、缩放和节点输入框如何避免手势冲突？', tags: ['Pointer Events', '触屏', '框选', '交互状态机'],
    summary: '先明确当前操作模式，再决定事件归属。平移、拖节点、框选和文本编辑不应同时响应同一手势；用 Pointer Events 统一输入，配合指针捕获和取消处理。',
    detail: `可采用 idle / panning / dragging / selecting / editing 状态。pointerdown 根据目标和快捷键进入状态，pointermove 只更新当前操作，pointerup 提交，pointercancel 或失焦时清理。

实际交互约定示例：

- 空格 + 拖动平移；空白处拖动框选；节点主体拖动移动。
- 节点内输入框进入编辑时，不启动节点拖拽，也不截获它的常用编辑快捷键。
- 手机单指移动节点或平移，双指缩放；记录两指中心及距离变化。
- 使用 setPointerCapture 保持指针离开目标后仍能收尾，并处理丢失捕获。

touch-action 应按画布交互区域设置；不要对整个页面一刀切禁用浏览器手势。React Flow 等编辑器已有手势配置和防拖拽工具类，优先沿用它们的事件体系。

补充键盘移动、缩放按钮和清晰焦点；不能让所有操作只能靠鼠标手势完成。`,
    source: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', sourceLabel: 'MDN · Pointer Events',
  },
  {
    id: 'ai-canvas-performance', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '无限画布节点很多、又在流式生成时，怎么避免卡顿？', tags: ['性能', '局部订阅', '视口裁剪', 'LOD'],
    summary: '把高频视口变化、单节点文本和整个文档的更新隔离。减少无关组件重渲染、屏幕外绘制和昂贵视觉效果，再根据性能记录决定是否使用空间索引、分级细节或 Worker。',
    detail: `场景：画布里有 500 张卡片，其中两张正在生成内容。拖动一张卡片时，其他 499 张不应重新解析 Markdown。

可以逐步检查：

1. 节点组件和回调是否稳定，是否每次拖动都创建新的 nodeTypes。
2. 侧栏是否订阅了整个 nodes 数组，只为显示选中节点标题；改为订阅需要的字段。
3. 流式文本是否按帧批量提交，只更新对应节点。
4. 可视区域之外的复杂内容是否可以裁剪，低缩放时是否只显示标题和缩略图。
5. 自动布局或大规模空间查询是否占用主线程；适合的纯计算可交给 Worker。

Canvas 方案还要检查重绘范围、图层数量和命中检测；可参考 [Konva 性能指南](https://konvajs.org/docs/performance/All_Performance_Tips.html)。不要仅凭节点数量承诺固定帧率，必须使用目标设备上的真实卡片测量。`,
    pitfall: '裁剪不能把正在编辑的节点突然卸载；放到 Worker 也不能消除大对象频繁序列化的成本。',
    source: 'https://reactflow.dev/learn/advanced-use/performance', sourceLabel: 'React Flow · 性能优化',
  },
  {
    id: 'ai-canvas-layout', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: 'AI 生成一组节点后，如何自动布局而不打乱用户已有排版？', tags: ['Dagre', 'ELK', '自动布局', '增量布局'],
    summary: '模型生成语义结构和连接关系，布局算法负责几何位置。先获取节点尺寸，计算布局，再以一次操作应用；通常只布局新生成的区域，并保留用户锁定或手动调整的节点。',
    detail: `对于树或简单有向图，可评估 Dagre；对端口、层级和约束更复杂的图，可评估 ELK。React Flow 展示节点和边，自动布局需要另行接入算法。

实际场景：用户说“为这份方案生成执行流程”。先验证节点和边是否完整，再对新增子图布局，找到当前视口附近不重叠的位置，最后把预览交给用户。

长文本导致节点高度变化时，可以先限制卡片摘要高度；或者测量真实尺寸后重新计算，但不要每收到一个 token 都全图重排。

异步布局需要绑定文档 revision：计算过程中用户可能移动节点，过期结果不能直接覆盖最新位置。完成后由用户选择是否聚焦新区域，不应在用户阅读别处时突然移动视口。`,
    source: 'https://reactflow.dev/learn/layouting/layouting', sourceLabel: 'React Flow · 布局算法选型',
  },
  {
    id: 'ai-canvas-save-assets', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '无限画布如何自动保存、离线恢复和管理图片资源？', tags: ['IndexedDB', '快照', '版本迁移', '资产存储'],
    summary: '把文档快照、待提交操作和二进制资产分开保存。使用版本字段做结构迁移，客户端保留恢复副本，服务端确认后再标记已同步；防抖只控制频率，不能代替一致性设计。',
    detail: `场景：一块画布包含便签和 AI 生成图片。节点保存 assetId 与几何信息，图片由对象存储管理；本地可通过 IndexedDB 保存草稿、待同步操作和必要的文件副本。

建议区分“已保存在此设备”和“已同步到服务器”。拖动过程可在内存中更新，拖动结束立即形成操作，再将网络保存适当合并；不要只在页面关闭时保存，因为该事件不保证触发。

每份文档带 schemaVersion，升级前迁移并保留可恢复版本。服务端提交携带基准 revision 或操作 ID，防止旧标签页覆盖新版本。

tldraw 的 persistenceKey 可用于浏览器内持久化，快照则可接入自有后端；本地缓存不自动等于跨设备同步或备份。资源上传未完成时要有 pending 状态，删除节点也不要立即删除仍被其他节点引用的文件。`,
    source: 'https://tldraw.dev/docs/persistence', sourceLabel: 'tldraw · 持久化与快照',
  },
  {
    id: 'ai-canvas-undo-transactions', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '拖拽和 AI 批量修改，如何设计撤销与重做？', tags: ['Undo', 'Redo', '事务', '操作历史'],
    summary: '一次用户意图对应一条历史记录，而不是每个 pointermove 或 token 都入栈。保存可逆操作或前后差异，把批量 AI 修改作为一个事务，并区分本地操作、远端操作和外部任务副作用。',
    detail: `例如用户拖动节点三秒，过程里产生上百次位置变化，撤销应一次回到拖动前。AI 新建十张便签并连线，也可以整体撤销。

一种操作结构是 operationId + origin + changes，其中 changes 记录被修改字段的 before / after，或可以求逆的命令。需要保留创建、删除及连线的依赖顺序。

实际场景：AI 生成图片任务仍在运行，用户撤销了占位节点。文档撤销和取消服务端任务是两个动作；即使任务之后完成，也不能把被撤销的节点复活。

多人场景下，“撤销我的操作”不能粗暴恢复整个旧快照，否则会抹掉别人的更新。Yjs UndoManager 的 scope、origin 和 capture 分组可帮助管理本地历史，但业务资源上传、任务取消仍需单独处理。`,
    pitfall: '一次撤销不能保证回滚已经发送的邮件、已发布的内容或已发生的模型调用费用。',
    source: 'https://docs.yjs.dev/api/undo-manager', sourceLabel: 'Yjs · UndoManager',
  },
  {
    id: 'ai-canvas-collaboration', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '无限画布',
    title: '多人协作画布为什么不能只把整个 JSON 广播给其他人？', tags: ['协作', 'CRDT', 'Yjs', 'WebSocket', 'Presence'],
    summary: '整份 JSON 覆盖会丢失并发编辑，也会造成大量传输。应使用增量操作与冲突策略，或采用 CRDT / 编辑器同步方案；文档、在线光标和权限仍需要各自的生命周期。',
    detail: `场景：甲改便签文字，乙同时移动它。按整份文档最后写入获胜会丢掉其中一次修改；拆成稳定节点 ID 和字段级变更后，才有机会合并不同属性。

可以选择 Yjs + 合适的网络 provider，或使用编辑器配套的同步机制。不要把 Yjs、tldraw sync 和自建全量覆盖同时当作文档的权威来源。

需要另外定义业务规则：

- 光标、选区和在线状态属于 presence，通常不进入长期历史。
- 两人同时移动同一节点，采用怎样的冲突策略或交互提示。
- 删除节点后收到迟到的 AI 结果，是丢弃还是另存为结果。
- 服务端按房间验证成员权限、资源访问和写入范围。

CRDT 解决特定数据结构的合并，不自动解决“谁可以删除”“模型任务只执行一次”等问题。断线重连还需要状态同步、持久化和版本兼容。`,
    source: 'https://docs.yjs.dev/getting-started/a-collaborative-editor', sourceLabel: 'Yjs · 协作模型与 Provider',
  },
  {
    id: 'ai-canvas-structured-patch', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: '如何让 AI 安全地修改无限画布中的节点？', tags: ['结构化输出', 'Schema', 'Patch', '版本冲突', '场景'],
    summary: '让模型提出受限制的结构化操作，应用验证后再执行。输入限定选区和上下文，输出限定允许的动作、目标 ID 和基准版本；先预览差异，再作为一个可撤销操作提交。',
    detail: `例如“把选中的便签整理成三个主题”，返回的可以是业务操作计划：

\`\`\`json
{
  "baseRevision": 42,
  "operations": [
    { "type": "createGroup", "id": "group-a", "title": "用户需求" },
    { "type": "moveToGroup", "nodeId": "note-7", "groupId": "group-a" }
  ]
}
\`\`\`

服务端和应用层校验 schema、操作数量、目标是否存在、权限及版本。模型给出的新 ID 可作为临时引用，由应用映射到真实 ID；不要让它覆盖已有节点。

预览阶段高亮“将新增、修改、移动”的内容。若用户在等待期间编辑了目标节点，重新计算或要求重新确认相关差异，而不是静默覆盖。

结构化输出降低了解析的不确定性，不能证明操作语义正确或拥有权限。坐标、外链、文本长度和可调用工具仍需业务校验。

支持部分接受时，先建立操作依赖关系：删除某个 createGroup 后，依赖它的 moveToGroup 不能单独提交。应用前再次检查节点版本，重新校验所选子计划，并生成一笔包含逆操作的事务。前端预览通过不等于服务端可跳过授权；失败时保留预览和错误，不留下半组节点。`,
    source: 'https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data', sourceLabel: 'AI SDK · 结构化输出；画布操作为业务示例',
  },
  {
    id: 'ai-canvas-async-nodes', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: '画布中的 AI 图片节点如何处理生成、重试和过期结果？', tags: ['图片生成', '异步任务', '幂等', '节点版本'],
    summary: '节点内容与生成运行分开管理。每次生成有独立 runId，并绑定节点 ID 和输入版本；结果返回时校验目标仍存在且输入未变，才能应用到当前节点。',
    detail: `场景：用户以提示词 A 发起生成，随后修改为 B 再次生成。A 的结果晚到，不能覆盖 B。

建议的生命周期是 queued → running → succeeded / failed / cancelled。前端只展示后端确认的状态；没有真实百分比时使用阶段提示，不伪造进度。

提交时携带幂等键；重试创建新的运行身份，避免相同事件重复插入图片。结果中返回 assetId、尺寸和必要元信息，由服务端管理访问地址。

如果用户已删除节点，可以按产品规则丢弃关联或把结果放进独立结果区，不能自动恢复被删除的节点。生成失败应保留提示词、输入资产和错误类别，让用户可以修正后重试。

服务端运行与前端订阅分离后，关标签页不必丢任务；但用户点击取消时，要有显式取消接口和取消失败的反馈。`,
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-resume-streams', sourceLabel: 'AI SDK · 运行与连接生命周期参考',
  },
  {
    id: 'ai-canvas-workflow', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: 'AI 工作流画布中，连线如何变成真正的执行流程？', tags: ['工作流', 'DAG', '端口类型', '任务调度', 'React Flow'],
    summary: '连线描述输入输出依赖，画布编辑器只负责编辑展示；运行时还需要图校验、调度、结果传递、失败策略和版本快照。连起来不代表这些节点已经可以执行。',
    detail: `以“文件 → 文本提取 → 摘要 → 思维导图”为例：

1. 节点端口声明输入输出类型，连接时检查文件、文本、图结构是否兼容。
2. 提交运行前检查缺失输入、悬空边和环。若产品只支持 DAG，用拓扑排序确定就绪节点；若允许循环，另行定义终止条件与迭代上限。
3. 以本次文档快照执行，用户继续编辑画布不应改变已启动运行的输入。
4. 调度器控制并发、超时、重试及取消；下游只消费对应版本的上游结果。
5. 前端通过 runId + nodeId 展示每个节点状态，失败节点的下游可标为 blocked。

React Flow 可以在连线阶段提供验证交互，服务端仍要再次校验完整图。缓存结果需要考虑节点输入、参数、模型等条件，不能只用节点 ID 作为缓存键。

任务恢复从服务端保存的节点检查点开始，记录输入摘要、输出资产、模型与配置版本。暂停表示不再调度新节点，在途任务是继续还是取消需单独定义；恢复时重新验证权限与资产有效性。按用户和提供方限制并发，配合有界队列、退避和 Retry-After。已完成且仍匹配输入版本的节点可复用结果，有副作用的节点通过幂等键防止重复执行。`,
    pitfall: '重试整条工作流可能重复执行有副作用的节点；应定义可重试范围并使用幂等操作。',
    source: 'https://reactflow.dev/examples/interaction/prevent-cycles', sourceLabel: 'React Flow · 连线环检测示例',
  },
  {
    id: 'ai-chat-canvas-scenario', category: 'ai', reviewedAt: '2026-12-08', version: 'AI SDK 7；架构示例需结合具体服务实现', topic: '场景实战',
    title: '“AI 对话 + 无限画布”的知识整理助手，完整链路如何设计？', tags: ['AI 对话', '无限画布', '知识整理', '完整场景'],
    summary: '聊天负责表达意图和解释结果，画布负责结构化编辑。两者共享文档与资源 ID，通过可验证的操作连接；从选区构建上下文，将模型结果预览为节点，再由应用提交并记录来源。',
    detail: `实际场景：用户选中三张调研卡片，输入“整理为用户旅程，并标出证据”。

**技术组合示例**：React + TypeScript 构建界面，AI SDK 管理聊天消息，React Flow 展示旅程节点与连线，schema 校验结构化计划；后端管理会话、文档、任务与模型调用。偏自由手绘的产品可将 React Flow 换成 tldraw。

**实现流程**：

1. 前端收集选中节点 ID 和当前 revision；服务端重新读取有权限的节点内容，控制上下文长度。
2. 聊天流展示处理状态与解释，结构化结果单独传输，不从自然语言里用正则提取节点。
3. 校验计划后生成临时预览，布局器计算新增区域的位置，保留原始卡片。
4. 用户应用后，在一个事务中创建节点和连线；节点保存来源文档、消息及运行 ID。
5. 后续从节点可以追溯证据，从聊天中的结果可以定位到画布对象。

**验收重点**：选区为空、生成期间节点被修改、结果重复到达、断网恢复、撤销后迟到结果、手机上聊天与画布面板切换。先完成单人“选区 → 生成 → 预览 → 应用 → 撤销”的闭环，再加入协作与复杂工具。`,
    source: 'https://ai-sdk.dev/docs/ai-sdk-ui/streaming-data', sourceLabel: 'AI SDK · 自定义数据；完整链路为架构示例',
  },
]
