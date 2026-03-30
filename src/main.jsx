import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Landing from './Landing.jsx'
import App from './App.jsx'

function Root() {
  const [page, setPage] = useState('landing')

  if (page === 'app') {
    return <App onBack={() => setPage('landing')} />
  }
  return <Landing onEnterApp={() => setPage('app')} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
