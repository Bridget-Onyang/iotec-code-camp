import { useQuery } from 'convex/react'
import { ArrowLeft } from 'lucide-react'
import { CreateBlogForm } from '@/components/admin/CreateBlogForm'
import type { Id } from '../../../convex/_generated/dataModel'
import { blogsApi } from '@/data/convexApi'
import { isConvexConfigured } from '@/lib/convex'
import { Link, useLocation } from '@/navigation/RouterContext'
import { PATHS } from '@/navigation/paths'

export function AdminEditBlogPage() {
  const { search } = useLocation()
  const id = new URLSearchParams(search).get('id') as Id<'blogs'> | null
  const blog = useQuery(blogsApi.getForAdmin, id ? { id } : 'skip')

  return (
    <div className="flex flex-1 flex-col">
      <Link
        to={PATHS.ADMIN_BLOGS}
        className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        <span>Back to articles</span>
      </Link>
      <div className="mt-4">
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Edit Blog</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Update the essay details, body, access, and publishing status.
        </p>
      </div>
      {!isConvexConfigured ? (
        <p className="mt-8 text-sm text-muted-foreground">Connect Convex before editing blogs.</p>
      ) : !id ? (
        <p className="mt-8 text-sm text-muted-foreground">Choose a blog from the table to edit.</p>
      ) : blog === undefined ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading blog…</p>
      ) : blog === null ? (
        <p className="mt-8 text-sm text-muted-foreground">This blog could not be found.</p>
      ) : (
        <CreateBlogForm key={blog._id} blog={blog} />
      )}
    </div>
  )
}
