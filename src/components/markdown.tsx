import { memo } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

const components: Components = {
  img: ({ node: _node, alt, ...props }) => <img {...props} alt={alt || '题解配图'} loading="lazy" decoding="async" className="markdown-image" onError={event => { event.currentTarget.alt = '原站配图暂时无法加载'; event.currentTarget.dataset.failed = 'true' }} />,
  table: ({ node: _node, ...props }) => <div className="markdown-table" tabIndex={0} role="region" aria-label="答案表格，可横向滚动"><table {...props} /></div>,
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
}

export default memo(function Markdown({ content }: { content: string }) {
  return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{content}</ReactMarkdown></div>
})
