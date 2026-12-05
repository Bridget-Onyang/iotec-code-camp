import { ConvexError } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new ConvexError("Sign in to access the admin dashboard.");
  }

  const claims = identity as typeof identity & { role?: unknown };
  if (claims.role !== "admin") {
    throw new ConvexError("Admin access is required for this action.");
  }

  return identity;
}
