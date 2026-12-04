import { ConvexProvider, ConvexReactClient } from 'convex/react'
import { ConvexProviderWithClerk } from 'convex/react-clerk'
import { ClerkProvider, useAuth } from '@clerk/react'
import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { convexUrl } from '@/lib/convex'
import { clerkPublishableKey } from '@/lib/clerk'

const convex = convexUrl ? new ConvexReactClient(convexUrl) : null

function AuthenticatedConvexProvider({ children }: { children: ReactNode }) {
  if (!convex) return children
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  )
}

function withConvexProvider(children: ReactNode) {
  if (!convex) return children
  if (!clerkPublishableKey) {
    return <ConvexProvider client={convex}>{children}</ConvexProvider>
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <AuthenticatedConvexProvider>{children}</AuthenticatedConvexProvider>
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  withConvexProvider(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
