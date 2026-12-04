import { SignInButton, useUser } from '@clerk/react'
import { useConvexAuth } from 'convex/react'
import { LockKeyhole } from 'lucide-react'
import type { ReactNode } from 'react'
import { AdminLayout } from './AdminLayout'
import { Button } from '@/components/ui/button'

function GateMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 text-foreground">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <LockKeyhole aria-hidden="true" className="mx-auto size-7 text-muted-foreground" />
        <h1 className="mt-4 font-serif text-2xl">Admin access</h1>
        <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </div>
  )
}

export function AdminAccessGate({ children }: { children: ReactNode }) {
  const { isLoaded, user } = useUser()
  const { isLoading: isConvexLoading, isAuthenticated } = useConvexAuth()

  if (!isLoaded || isConvexLoading) {
    return <GateMessage>Checking your sign-in…</GateMessage>
  }

  if (!user) {
    return (
      <GateMessage>
        <p>Sign in with the authorized admin account to continue.</p>
        <SignInButton mode="modal">
          <Button className="mt-5">Sign in</Button>
        </SignInButton>
      </GateMessage>
    )
  }

  if (!isAuthenticated) {
    return (
      <GateMessage>
        Clerk sign-in succeeded, but this Convex deployment is not connected to Clerk yet.
        Finish the Clerk and Convex setup described in the project README.
      </GateMessage>
    )
  }

  if (user.publicMetadata.role !== 'admin') {
    return <GateMessage>This account does not have the admin role.</GateMessage>
  }

  return <AdminLayout>{children}</AdminLayout>
}
