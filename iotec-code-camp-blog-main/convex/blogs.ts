import { ConvexError, v } from "convex/values";
import { env, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import {
  blogCategoryValidator,
  blogStatusValidator,
  subscriptionModeValidator,
} from "./schema";
import { requireAdmin } from "./adminAuth";

const MAX_PUBLIC_BLOGS = 50;
const MAX_ADMIN_BLOGS = 100;

async function resolveCoverUrl<T extends { coverImageStorageId?: string; coverImageUrl?: string }>(
  ctx: QueryCtx | MutationCtx,
  blog: T,
) {
  if (blog.coverImageUrl || !blog.coverImageStorageId) {
    return { ...blog, coverImageUrl: blog.coverImageUrl ?? null };
  }

  const url = await ctx.storage.getUrl(blog.coverImageStorageId as never);
  return { ...blog, coverImageUrl: url };
}

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const blogs = await ctx.db
      .query("blogs")
      .withIndex("by_status_and_updatedAt", (q) => q.eq("status", "published"))
      .order("desc")
      .take(MAX_PUBLIC_BLOGS);

    return await Promise.all(
      blogs.map(async (blog) => ({
        ...(await resolveCoverUrl(ctx, blog)),
        fullContentHtml: "",
        paymentCurrency: env.IOTEC_PAY_CURRENCY ?? null,
      })),
    );
  },
});

export const getBySlug = query({
  args: { slug: v.string(), accessKey: v.optional(v.string()) },
  handler: async (ctx, { slug, accessKey }) => {
    const blog = await ctx.db
      .query("blogs")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (!blog || blog.status !== "published") {
      return null;
    }

    const accessId = accessKey ? ctx.db.normalizeId("transactions", accessKey) : null;
    const access = accessId ? await ctx.db.get(accessId) : null;
    const hasAccess =
      blog.subscriptionMode !== "paid" ||
      (access?.blogId === blog._id &&
        access.transactionType === "subscription" &&
        access.status === "completed");
    const publicBlog = await resolveCoverUrl(ctx, blog);

    return {
      ...publicBlog,
      fullContentHtml: hasAccess ? blog.fullContentHtml : "",
      authorizedHtml: hasAccess ? blog.fullContentHtml : blog.previewContentHtml,
      hasAccess,
      paymentCurrency: env.IOTEC_PAY_CURRENCY ?? null,
    };
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const blogs = await ctx.db
      .query("blogs")
      .order("desc")
      .take(MAX_ADMIN_BLOGS);

    return await Promise.all(
      blogs.map(async (blog) => ({
        ...(await resolveCoverUrl(ctx, blog)),
        fullContentHtml: "",
      })),
    );
  },
});

export const getForAdmin = query({
  args: { id: v.id("blogs") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    return await ctx.db.get(id);
  },
});

export const create = mutation({
  args: {
    slug: v.string(),
    title: v.string(),
    subtitle: v.string(),
    excerpt: v.string(),
    previewContentHtml: v.string(),
    fullContentHtml: v.string(),
    category: blogCategoryValidator,
    tags: v.optional(v.array(v.string())),
    readTime: v.string(),
    wordCount: v.number(),
    status: blogStatusValidator,
    subscriptionMode: subscriptionModeValidator,
    price: v.object({
      amount: v.number(),
      currency: v.string(),
    }),
    coverImageStorageId: v.optional(v.id("_storage")),
    coverImageUrl: v.optional(v.string()),
    coverImageData: v.object({
      alt: v.string(),
      caption: v.string(),
      fileName: v.optional(v.string()),
      fileSize: v.optional(v.number()),
      dimensions: v.optional(v.string()),
    }),
    author: v.optional(
      v.object({
        id: v.string(),
        name: v.string(),
        role: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    if (args.subscriptionMode === "paid" && args.price.amount < 500) {
      throw new ConvexError("Paid essays must be priced at UGX 500 or more.");
    }
    if (args.subscriptionMode === "paid" && args.price.currency.toUpperCase() !== "UGX") {
      throw new ConvexError("Paid essay prices must be stored in UGX.");
    }
    const slug = args.slug.trim().toLowerCase();

    const existing = await ctx.db
      .query("blogs")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();

    if (existing) {
      throw new ConvexError("A blog with this slug already exists. Choose a different one.");
    }

    const id = await ctx.db.insert("blogs", {
      ...args,
      slug,
      updatedAt: Date.now(),
    });

    return { id, slug };
  },
});

export const update = mutation({
  args: {
    id: v.id("blogs"),
    slug: v.string(),
    title: v.string(),
    subtitle: v.string(),
    excerpt: v.string(),
    previewContentHtml: v.string(),
    fullContentHtml: v.string(),
    category: blogCategoryValidator,
    tags: v.optional(v.array(v.string())),
    readTime: v.string(),
    wordCount: v.number(),
    status: blogStatusValidator,
    subscriptionMode: subscriptionModeValidator,
    price: v.object({ amount: v.number(), currency: v.string() }),
    coverImageStorageId: v.optional(v.id("_storage")),
    coverImageUrl: v.optional(v.string()),
    coverImageData: v.object({
      alt: v.string(),
      caption: v.string(),
      fileName: v.optional(v.string()),
      fileSize: v.optional(v.number()),
      dimensions: v.optional(v.string()),
    }),
    author: v.optional(v.object({ id: v.string(), name: v.string(), role: v.string() })),
  },
  handler: async (ctx, { id, ...args }) => {
    await requireAdmin(ctx);
    const current = await ctx.db.get(id);
    if (!current) throw new ConvexError("This blog no longer exists.");
    if (args.subscriptionMode === "paid" && args.price.amount < 500) {
      throw new ConvexError("Paid essays must be priced at UGX 500 or more.");
    }
    if (args.subscriptionMode === "paid" && args.price.currency.toUpperCase() !== "UGX") {
      throw new ConvexError("Paid essay prices must be stored in UGX.");
    }

    const slug = args.slug.trim().toLowerCase();
    const existing = await ctx.db
      .query("blogs")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) {
      throw new ConvexError("A blog with this slug already exists. Choose a different one.");
    }

    await ctx.db.patch(id, {
      ...args,
      slug,
      updatedAt: Date.now(),
      ...(args.coverImageStorageId !== undefined
        ? { coverImageStorageId: args.coverImageStorageId, coverImageUrl: undefined }
        : args.coverImageUrl !== undefined
          ? { coverImageStorageId: undefined, coverImageUrl: args.coverImageUrl }
          : {
              coverImageStorageId: current.coverImageStorageId,
              coverImageUrl: current.coverImageUrl,
            }),
    });
    return { id, slug };
  },
});

export const generateCoverUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
