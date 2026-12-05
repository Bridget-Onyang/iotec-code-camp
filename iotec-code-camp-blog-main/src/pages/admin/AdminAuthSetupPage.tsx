export function AdminAuthSetupPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-6 text-foreground">
      <section className="max-w-xl rounded-2xl border border-border bg-white p-8">
        <h1 className="font-serif text-2xl">Admin sign-in needs setup</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Admin routes are unavailable until Clerk and Convex authentication are configured.
          Add the Clerk publishable key to the frontend and the Clerk issuer domain to the Convex
          deployment, then follow the admin role steps in the README.
        </p>
      </section>
    </main>
  )
}
