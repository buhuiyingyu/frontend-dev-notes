# DevNotes · 个人前端问答知识库

React 19 + Vite + TypeScript + Tailwind CSS + shadcn/ui + Tabler Icons。

## 启动和验证

推荐 Node.js 22.22 或更新的受支持 LTS 版本。

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## 使用方式

- 14 个分类、295 个问题及全部答案始终在同一页面完整展开，采用连续正文布局，无卡片折叠、分页或详情跳转。
- 左侧按编号和分类列出问题，点击分类标题可折叠或展开，点击问题跳到正文锚点。默认展开，阅读进入其他分类时自动展开对应分类，搜索时展开匹配分类。
- 向下或向上阅读时，目录跟随正文位置高亮当前问题；目录自身会滚动以保持当前条目可见，不会强制移动正文。
- 搜索只作用于目录，右侧始终保留全部问题。
- Ctrl / Cmd + K 聚焦目录搜索；手机上会打开目录。问题和小节锚点支持刷新、复制分享和浏览器前进 / 后退。
- 电脑使用固定目录，宽度小于 1024px 使用抽屉目录。手机正文单列，代码块独立滚动，统一使用浅色界面。

## 内容结构

```text
src/
  data/
    types.ts                # 分类、主题、知识点类型
    imported/               # 上游原文存档，不进入页面
    reviewed/               # 修订答案、新增题与合并映射（手工维护）
    questions/
      index.ts              # 汇总入口
      css.ts                # 每类内容独立维护
      react.ts
      vue.ts
      vite.ts
      webpack.ts
      ai.ts
      ai-chat.ts            # AI 对话技术与实际场景
      ai-canvas.ts          # 无限画布技术与实际场景
  components/
    question-reader.tsx      # 完整问题正文
    reading-directory.tsx   # 问题目录与搜索
    markdown.tsx            # Markdown 正文
    ui/                     # shadcn/ui 组件
  hooks/use-reading-position.ts # 滚动位置与当前锚点
  lib/knowledge.ts          # 问题与答案搜索
  lib/knowledge.test.ts
  lib/reading.ts            # 小节锚点、定位规则和旧链接兼容
  lib/reading.test.ts
  App.tsx                   # 连续阅读布局和锚点跳转
  index.css                 # 主题与响应式样式
```

在对应分类文件追加 `Question` 即可，数量和目录自动更新。例如：

```ts
{
  id: 'react-my-question', // 保持唯一且稳定，定位链接使用此 ID
  category: 'react',
  topic: '状态与 Hooks', // 使用 types.ts 中该分类已定义的主题
  title: '这个问题如何回答？',
  summary: '用一小段话写清核心结论。',
  tags: ['Hooks'],
  detail: '可选：Markdown 深入解释和代码示例。',
  pitfall: '可选：容易混淆的边界。',
  followups: ['可选：常见追问'],
  source: 'https://react.dev/',
  reviewedAt: '2026-12-08',
  version: 'React 19.3',
}
```

新增主题或分类修改 `types.ts` 和内容汇总入口，目录自动生成。正文不启用任意 HTML。

## 前端 × AI 专题

共 38 道问答，覆盖模型接入、流式对话、RAG 引用、工具卡片、语音、MCP、上下文预算、提示注入与本地推理，以及无限画布选型、坐标、手势、布局、协作、保存、撤销和任务调度。已有工具卡片、评估、画布操作计划与工作流题进一步补充了白名单组件、回归评测、部分接受和检查点恢复。

每题提供简答、实现思路或示意代码、实际场景及参考资料。内容核对日期为 2026-12-08，标明适用版本；架构和业务状态设计属于示例方案，代码片段不是完整可运行产品。React Flow、tldraw、AI SDK 等仅在知识内容中介绍，没有作为应用依赖安装。

## 题库修订与上游存档

上游来自 [febobo/web-interview](https://github.com/febobo/web-interview)，固定版本为 `7a688c8d941d3b9622fdb95f4c1089a1749b3630`。220 道原题留在 `src/data/imported/` 作来源存档，不再直接进入阅读页面。微信小程序与 Linux 分类继续排除。

2026-12-08 内容整理：

- 191 道上游题以修订答案展示，旧 API 示例和错误结论已替换；基础 CSS 三角形题保留原理。
- 29 道重复或过时题合并/下架，`reviewed/retired.json` 记录原因与替代题；旧问题及小节链接跳转到主问题。
- 42 道新增题保存在 `reviewed/additions.json`；原有 62 道项目问答继续保留并补充版本、来源与相关内容。
- 共 295 道问答、14 个分类；ES6 改名“现代 JavaScript”，分类 ID 保留以兼容旧链接。
- `reviewed/questions.json` 保存修订答案，保留原题 ID 和 `upstreamSource`，参考链接指向当前技术文档。

每题记录 `reviewedAt` 和 `version`，在参考文档区域显示。这是指定日期的核对结果，不是自动保证永久最新；更新题目时同时核对示例与来源，再更新日期。Vue 采用 3.5 稳定版口径，不把 3.6 RC 写成稳定版。内容更新没有顺带升级应用依赖。

需要重新采集上游时，准备其本地副本后运行：

```bash
npm run import:interview
# 或指定已有副本
npm run import:interview -- /path/to/web-interview
```

导入脚本只更新原始存档，不覆盖修订答案，也不会自动把新增或过时原文重新展示。新增上游题需人工决定修订或合并，覆盖检查会提示尚未处理的题目。正常启动、构建不需要下载上游仓库。许可和署名见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

验证使用 `npm test` 和 `npm run build`。受限 Windows 环境若不允许创建测试子进程，可用 `npm test -- --pool=threads`。测试覆盖数据完整性、检索、所有合并锚点以及排序、二分和 LRU 示例；未逐段运行依赖框架、服务端或模型服务的教学片段。全量内容连续渲染仍会带来大于 500 kB 的内容 chunk 提示。

## 锚点与旧版兼容

旧文章和旧问题链接会转换为对应的原生页面锚点，旧分类链接定位到该分类的第一个问题。

例如问题链接为 `#question-react-key`，深入理解小节为 `#question-react-key-detail`。点击目录会记录导航历史，自动跟随高亮不会增加历史记录。

页面不再读取或写入收藏和掌握程度记录，浏览器中已有的旧记录不会被清除。

## 部署与范围

GitHub Pages 发布地址为 `https://buhuiyingyu.github.io/frontend-dev-notes/`。推送到 `main` 后，`.github/workflows/deploy.yml` 使用 Node.js 24 安装锁定依赖、运行测试与构建，再发布 `dist`。GitHub 仓库的 Settings → Pages → Source 使用 GitHub Actions。

工作流设置 `VITE_BASE_PATH=/frontend-dev-notes/`，本地开发默认仍使用 `/`。在 PowerShell 预览部署产物：

```powershell
$env:VITE_BASE_PATH = '/frontend-dev-notes/'
npm run build
npm run preview
# 打开 http://localhost:4173/frontend-dev-notes/
```

部署完全使用静态资源，不需要模型密钥或额外运行服务。更新域名或仓库名时同步调整工作流中的路径。

`npm run build` 生成 `dist/`，使用浏览器原生页面锚点，静态服务器无需配置页面路径回退。部署到子目录时设置 `vite.config.ts` 的 `base`。

这是个人阅读与复习框架，内容随代码维护；未接入账号、后台编辑器、云端同步或模型调用。示例问答用于搭建基础知识体系，具体 API 以对应版本的官方文档为准。
