import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { convexUrl } from '@/lib/convex'

const convex = convexUrl ? new ConvexReactClient(convexUrl) : null

function withConvexProvider(children: ReactNode) {
  if (!convex) return children
  return <ConvexProvider client={convex}>{children}</ConvexProvider>
}

createRoot(document.getElementById('root')!).render(
  withConvexProvider(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
