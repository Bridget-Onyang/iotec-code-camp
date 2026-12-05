import { useQuery } from 'convex/react'
import { adminApi } from '@/data/convexApi'

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString('en-UG', { dateStyle: 'medium', timeStyle: 'short' })
}

export function AdminTransactionsPage() {
  const transactions = useQuery(adminApi.listTransactions)

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Transactions</h1>
      <p className="mt-1 text-sm text-muted-foreground">Recent paid article collection attempts.</p>
      {transactions === undefined ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading transactions…</p>
      ) : transactions.length === 0 ? (
        <div className="my-auto py-16"><p className="text-sm text-muted-foreground">No transactions have been recorded yet.</p></div>
      ) : (
        <>
          <p className="mt-5 text-xs text-muted-foreground">Showing the latest {transactions.length} transactions (maximum 100).</p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-white">
            <table className="w-full min-w-[980px] border-collapse text-left text-sm">
              <thead className="bg-card/70 text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Date</th>
                  <th scope="col" className="px-4 py-3 font-medium">Article</th>
                  <th scope="col" className="px-4 py-3 font-medium">Reader</th>
                  <th scope="col" className="px-4 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-4 py-3 font-medium">Amount</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-t border-border/70">
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDate(transaction.createdAt)}</td>
                    <td className="max-w-xs truncate px-4 py-3 font-medium text-foreground">{transaction.blogTitle}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <span>{transaction.payerName ?? transaction.payerEmail}</span>
                      {transaction.payerName && <span className="block text-xs">{transaction.payerEmail}</span>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{transaction.payerPhoneNumber}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{transaction.currency} {transaction.amount.toLocaleString('en-UG')}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">{transaction.status}</span>
                    </td>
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
