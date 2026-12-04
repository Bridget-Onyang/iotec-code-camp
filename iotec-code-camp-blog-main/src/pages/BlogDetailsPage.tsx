import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from 'convex/react'
import type { Id } from '../../convex/_generated/dataModel'
import { ArrowLeft } from 'lucide-react'
import { BlogArticleHeader } from '@/components/blog/BlogArticleHeader'
import { BlogContent } from '@/components/blog/BlogContent'
import { BlogPaywallDialog } from '@/components/blog/BlogPaywallDialog'
import { Button } from '@/components/ui/button'
import { mapRemoteBlog } from '@/data/blogMapper'
import { blogsApi } from '@/data/convexApi'
import { getAuthorizedBlogHtml, getBlogById, MOCK_BLOGS, type BlogPost } from '@/data/mockBlogs'
import { isConvexConfigured } from '@/lib/convex'
import { useLocation, useNavigate } from '@/navigation/RouterContext'
import { PATHS } from '@/navigation/paths'

function BackToLandingButton() {
  const navigate = useNavigate()

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => navigate(PATHS.LANDING)}
      className="bg-white px-3.5 py-1.5 text-xs font-medium shadow-2xs"
    >
      <ArrowLeft aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <span>Back to Landing</span>
    </Button>
  )
}

function ArticleNotFound() {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col py-8 sm:py-12">
      <div className="mb-8"><BackToLandingButton /></div>
      <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground">Article not found</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        The essay you are looking for may have moved. Head back to the journal to keep reading.
      </p>
    </article>
  )
}

function ArticleLoading() {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col py-8 sm:py-12">
      <div className="mb-8"><BackToLandingButton /></div>
      <p className="text-sm text-muted-foreground">Loading essay…</p>
    </article>
  )
}

interface PaymentAccess {
  blogId: Id<'blogs'>
  paymentCurrency: 'ITX' | 'UGX' | null
  onUnlock: (accessKey: string) => void
}

function BlogArticleScreen({
  blog,
  isUnlocked,
  authorizedHtml,
  payment,
}: {
  blog: BlogPost
  isUnlocked: boolean
  authorizedHtml?: string
  payment?: PaymentAccess
}) {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-1 flex-col py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <BackToLandingButton />
      </div>

      <BlogArticleHeader blog={blog} isUnlocked={isUnlocked} />
      <BlogContent
        html={authorizedHtml ?? getAuthorizedBlogHtml(blog, isUnlocked)}
        isLocked={!isUnlocked}
      />

      {!isUnlocked && payment && (
        <BlogPaywallDialog
          blogId={payment.blogId}
          priceAmount={blog.priceAmount}
          paymentCurrency={payment.paymentCurrency}
          onUnlock={payment.onUnlock}
        />
      )}

      {!isUnlocked && !payment && (
        <p role="status" className="mt-6 rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
          Payment access is unavailable while the site is in offline preview mode.
        </p>
      )}
    </article>
  )
}

function LocalBlogArticle({ slug }: { slug: string | null }) {
  const blog = useMemo(() => (slug ? getBlogById(slug) : MOCK_BLOGS[0]), [slug])
  if (!blog) return <ArticleNotFound />
  return <BlogArticleScreen blog={blog} isUnlocked={!blog.isPaid} />
}

function RemoteBlogArticle({ slug }: { slug: string | null }) {
  const [accessKey, setAccessKey] = useState<string | undefined>(() =>
    slug ? window.localStorage.getItem(`blog-access:${slug}`) ?? undefined : undefined,
  )

  useEffect(() => {
    setAccessKey(slug ? window.localStorage.getItem(`blog-access:${slug}`) ?? undefined : undefined)
  }, [slug])

  const doc = useQuery(blogsApi.getBySlug, slug ? { slug, accessKey } : 'skip')

  const onUnlock = useCallback((key: string) => {
    if (!slug) return
    window.localStorage.setItem(`blog-access:${slug}`, key)
    setAccessKey(key)
  }, [slug])

  if (!slug) return <ArticleNotFound />
  if (doc === undefined) return <ArticleLoading />
  if (doc === null) return <ArticleNotFound />

  const blog = mapRemoteBlog(doc)
  const isUnlocked = doc.hasAccess ?? !blog.isPaid

  return (
    <BlogArticleScreen
      blog={blog}
      isUnlocked={isUnlocked}
      authorizedHtml={doc.authorizedHtml}
      payment={{
        blogId: doc._id as Id<'blogs'>,
        paymentCurrency: doc.paymentCurrency ?? null,
        onUnlock,
      }}
    />
  )
}

export function BlogDetailsPage() {
  const { search } = useLocation()
  const slug = new URLSearchParams(search).get('id')

  return isConvexConfigured ? <RemoteBlogArticle slug={slug} /> : <LocalBlogArticle slug={slug} />
}
