import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const root = resolve(process.argv[2] ?? '.cache/web-interview')
const docs = join(root, 'docs')
const commit = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const upstreamPackage = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const excludedDirectories = new Set(['applet', 'linux'])
const mapping = {
  css: ['css', '经典面试题'], React: ['react', '经典面试题'],
  vue: ['vue', 'Vue 2 面试题'], vue3: ['vue', 'Vue 3 面试题'],
  webpack: ['webpack', '经典面试题'], JavaScript: ['javascript', '经典面试题'],
  es6: ['es6', '经典面试题'], typescript: ['typescript', '经典面试题'],
  http: ['http', '经典面试题'], NodeJS: ['nodejs', '经典面试题'],
  git: ['git', '经典面试题'],
  algorithm: ['algorithm', '经典面试题'],
  design: ['design', '经典面试题'],
}

// 只读取上游配置中的目录数据，不执行下载的 JavaScript。
const config = await readFile(join(docs, '.vuepress/config.js'), 'utf8')
const navigation = [...config.matchAll(/\["([^"\n]+\/[^"\n]+)",\s*"([^"\n]+)"\]/g)]
const titles = new Map(navigation.map(match => [match[1], match[2]]))
const paths = new Set([...titles.keys()].filter(path => !excludedDirectories.has(path.split('/')[0])))
for (const directory of await readdir(docs, { withFileTypes: true })) {
  if (!directory.isDirectory() || directory.name.startsWith('.')) continue
  if (excludedDirectories.has(directory.name)) continue
  if (!mapping[directory.name]) throw new Error(`未映射的新分类：${directory.name}`)
  for (const name of (await readdir(join(docs, directory.name))).sort()) {
    if (name.endsWith('.md')) paths.add(`${directory.name}/${name.slice(0, -3)}`)
  }
}

const questions = []
const counts = {}
for (const path of paths) {
  const original = (await readFile(join(docs, `${path}.md`), 'utf8')).replace(/\r\n/g, '\n')
  const heading = original.match(/^[ \t]*(?:-\s+)?#\s+(.+)$/m)
  const title = (titles.get(path) ?? heading?.[1])?.replace(/^面试官[：:]\s*/, '').trim()
  if (!title) throw new Error(`缺少标题：${path}`)
  let detail = heading ? original.replace(heading[0], '') : original
  let fence = null
  detail = detail.split('\n').map(line => {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = null
      return line
    }
    if (fence) return line
    // 原文少量 HTML 配图转换为 Markdown；代码示例保持原样。
    return line.replace(/<img\b[^>]*\bsrc="(https?:\/\/[^"\s]+)"[^>]*\/?\s*>/gi, '![]($1)')
  }).join('\n').trim()
  const [directory, filename] = path.split('/')
  const [category, topic] = mapping[directory]
  const slug = filename.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const hash = createHash('sha256').update(path).digest('hex').slice(0, 8)
  questions.push({
    id: `web-interview-${directory.toLowerCase()}-${slug}-${hash}`,
    category, topic, title, tags: ['web-interview', directory], detail,
    source: `https://github.com/febobo/web-interview/blob/${commit}/docs/${path.split('/').map(encodeURIComponent).join('/')}.md`,
    sourceLabel: 'febobo/web-interview · 原题',
  })
  counts[directory] = (counts[directory] ?? 0) + 1
}
if (new Set(questions.map(q => q.id)).size !== questions.length) throw new Error('题目 ID 重复')
const output = resolve('src/data/imported')
await mkdir(output, { recursive: true })
await writeFile(join(output, 'web-interview.json'), JSON.stringify(questions, null, 2) + '\n')
await writeFile(join(output, 'web-interview-manifest.json'), JSON.stringify({
  repository: 'https://github.com/febobo/web-interview', commit,
  license: upstreamPackage.license, count: questions.length, categories: counts,
  files: [...paths].map(path => `docs/${path}.md`),
}, null, 2) + '\n')
console.log(JSON.stringify({ archived: questions.length, commit, categories: counts, note: '仅更新原文存档。页面使用 src/data/reviewed 中的修订内容，需人工审核后更新。' }, null, 2))
