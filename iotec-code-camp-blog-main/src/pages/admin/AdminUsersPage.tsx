import { useQuery } from 'convex/react'
import { adminApi } from '@/data/convexApi'

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString('en-UG', { dateStyle: 'medium' })
}

export function AdminUsersPage() {
  const subscribers = useQuery(adminApi.listSubscribers)

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Subscribers</h1>
      <p className="mt-1 text-sm text-muted-foreground">Readers with completed payments for paid articles.</p>
      {subscribers === undefined ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading subscribers…</p>
      ) : subscribers.length === 0 ? (
        <div className="my-auto py-16"><p className="text-sm text-muted-foreground">No paid article subscribers yet.</p></div>
      ) : (
        <>
          <p className="mt-5 text-xs text-muted-foreground">Showing {subscribers.length} subscribers (based on up to 500 completed payments).</p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="bg-card/70 text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Email</th>
                  <th scope="col" className="px-4 py-3 font-medium">Paid articles</th>
                  <th scope="col" className="px-4 py-3 font-medium">Latest payment</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.email} className="border-t border-border/70">
                    <td className="px-4 py-3 font-medium text-foreground">{subscriber.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">{subscriber.paidArticleCount}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(subscriber.latestPaymentAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
