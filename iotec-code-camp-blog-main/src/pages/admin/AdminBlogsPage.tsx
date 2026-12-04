import { useMemo, useState } from 'react'
import { useQuery } from 'convex/react'
import { Eye, Pencil, Plus, Search, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { blogsApi } from '@/data/convexApi'
import { isConvexConfigured } from '@/lib/convex'
import { cn } from '@/lib/utils'
import { Link } from '@/navigation/RouterContext'
import { PATHS } from '@/navigation/paths'

type BlogCategory = 'Learning' | 'Frontend' | 'Career'
type BlogStatus = 'draft' | 'published' | 'archived'
type BlogAccess = 'free' | 'paid'

const BLOG_CATEGORIES: BlogCategory[] = ['Learning', 'Frontend', 'Career']
const BLOG_STATUSES: BlogStatus[] = ['draft', 'published', 'archived']

function formatUpdatedAt(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function ConvexSetupNotice() {
  return (
    <div className="mt-8 rounded-xl border border-amber-200/80 bg-amber-50/70 px-5 py-4 text-sm text-amber-900">
      <p className="font-medium">Convex is not configured yet.</p>
      <p className="mt-1 text-xs leading-relaxed text-amber-800">
        Run <code className="rounded bg-white/70 px-1 py-0.5">npx convex dev</code> in
        <code className="ml-1 rounded bg-white/70 px-1 py-0.5">iotec-code-camp-blog-main</code>
        to create a deployment. That writes a real{' '}
        <code className="rounded bg-white/70 px-1 py-0.5">VITE_CONVEX_URL</code> and unlocks this
        page.
      </p>
    </div>
  )
}

function BlogsTable() {
  const blogs = useQuery(blogsApi.listAll)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<BlogCategory | 'all'>('all')
  const [status, setStatus] = useState<BlogStatus | 'all'>('all')
  const [access, setAccess] = useState<BlogAccess | 'all'>('all')

  const filteredBlogs = useMemo(() => {
    if (!blogs) return []

    const query = search.trim().toLocaleLowerCase()

    return blogs.filter((blog) => {
      const matchesSearch =
        !query ||
        [blog.title, blog.subtitle, blog.category, ...(blog.tags ?? [])].some((value) =>
          value.toLocaleLowerCase().includes(query),
        )
      const matchesCategory = category === 'all' || blog.category === category
      const matchesStatus = status === 'all' || blog.status === status
      const matchesAccess = access === 'all' || blog.subscriptionMode === access

      return matchesSearch && matchesCategory && matchesStatus && matchesAccess
    })
  }, [access, blogs, category, search, status])

  const hasActiveFilters =
    Boolean(search.trim()) || category !== 'all' || status !== 'all' || access !== 'all'

  const clearFilters = () => {
    setSearch('')
    setCategory('all')
    setStatus('all')
    setAccess('all')
  }

  if (blogs === undefined) {
    return <p className="mt-8 text-sm text-muted-foreground">Loading blogs…</p>
  }

  if (blogs.length === 0) {
    return (
      <div className="my-auto py-16">
        <p className="text-sm text-muted-foreground">
          No blogs yet. Click <span className="font-medium text-foreground">Create New Blog</span>{' '}
          to write your first essay.
        </p>
      </div>
    )
  }

  const selectClassName =
    'h-10 rounded-lg border border-border bg-white px-3 text-sm text-foreground shadow-2xs outline-none transition focus-visible:ring-2 focus-visible:ring-ring/40'

  return (
    <div className="mt-8">
      <div className="grid gap-3 rounded-xl border border-border bg-card/40 p-4 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(150px,190px))]">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <label htmlFor="blog-search" className="sr-only">
            Search blogs
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="blog-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search titles, topics, tags…"
            className="h-10 w-full rounded-lg border border-border bg-white py-2 pr-10 pl-9 text-sm text-foreground shadow-2xs outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition hover:bg-card hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:col-span-2 xl:col-span-3 xl:grid-cols-3">
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
            Category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as BlogCategory | 'all')}
              className={selectClassName}
            >
              <option value="all">All categories</option>
              {BLOG_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as BlogStatus | 'all')}
              className={selectClassName}
            >
              <option value="all">All statuses</option>
              {BLOG_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item[0].toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label className="col-span-2 grid gap-1.5 text-xs font-medium text-muted-foreground sm:col-span-1">
            Access
            <select
              value={access}
              onChange={(event) => setAccess(event.target.value as BlogAccess | 'all')}
              className={selectClassName}
            >
              <option value="all">Free and paid</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground sm:col-span-2 xl:col-span-4"
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear search and filters
          </button>
        )}
      </div>

      <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
        Showing {filteredBlogs.length} of {blogs.length}{' '}
        {blogs.length === 1 ? 'blog' : 'blogs'}
      </p>

      {filteredBlogs.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-border bg-card/30 px-6 py-12 text-center">
          <p className="font-medium text-foreground">No matching blogs found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another keyword or clear your search and filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
          >
            Reset to all blogs
          </button>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead className="bg-card/70 text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Access / Price
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Updated
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBlogs.map((blog) => (
                <tr key={blog._id} className="border-t border-border/70 transition hover:bg-card/30">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{blog.title}</p>
                    <p className="mt-0.5 max-w-sm truncate text-xs text-muted-foreground">
                      {blog.subtitle}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{blog.category}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                      {blog.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {blog.subscriptionMode === 'paid'
                      ? `${blog.price.currency} ${blog.price.amount.toLocaleString('en-US')}`
                      : 'Free'}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatUpdatedAt(blog.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      {blog.status === 'published' && (
                        <Link
                          to={PATHS.BLOG_DETAILS}
                          search={`?id=${encodeURIComponent(blog.slug)}`}
                          aria-label={`View ${blog.title}`}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-card"
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          View
                        </Link>
                      )}
                      <Link
                        to={PATHS.ADMIN_BLOG_EDIT}
                        search={`?id=${encodeURIComponent(blog._id)}`}
                        aria-label={`Edit ${blog.title}`}
                        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-card"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function AdminBlogsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">
            Articles &amp; Essays
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft, publish, and manage everything that appears in the journal.
          </p>
        </div>

        <Link
          to={PATHS.ADMIN_BLOG_CREATE}
          className={cn(
            buttonVariants(),
            'self-start px-4 py-2 text-xs font-medium shadow-2xs sm:self-auto',
          )}
        >
          <Plus aria-hidden="true" className="size-3.5" />
          <span>Create New Blog</span>
        </Link>
      </div>

      {isConvexConfigured ? <BlogsTable /> : <ConvexSetupNotice />}
    </div>
  )
}
