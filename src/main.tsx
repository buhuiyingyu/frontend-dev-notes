import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

const App = React.lazy(() => import('./App'))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><React.Suspense fallback={<p role="status" className="notice">正在加载知识库…</p>}><App /></React.Suspense></React.StrictMode>,
)
