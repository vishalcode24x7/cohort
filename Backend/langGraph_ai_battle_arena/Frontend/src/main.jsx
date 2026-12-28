import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.jsx'
import { ErrorBoundary } from './middleware/ErrorBoundary.jsx'
import { ArenaProvider } from './state/ArenaContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <ArenaProvider>
        <App />
      </ArenaProvider>
    </ErrorBoundary>
  </StrictMode>
)
