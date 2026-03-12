import { query, mutation } from "./_generated/server"
import { v } from "convex/values"

export const get = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null
    return ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()
  },
})

export const upsert = mutation({
  args: {
    userName: v.optional(v.string()),
    userImageSrc: v.optional(v.string()),
    activeCourseId: v.optional(v.id("courses")),
    hearts: v.optional(v.number()),
    points: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const existing = await ctx.db
      .query("userProgress")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .first()
    if (existing) {
      await ctx.db.patch(existing._id, args)
    } else {
      await ctx.db.insert("userProgress", {
        userId: identity.subject,
        userName: args.userName ?? identity.name ?? "User",
        userImageSrc: args.userImageSrc ?? "/mascot.svg",
        activeCourseId: args.activeCourseId,
        hearts: args.hearts ?? 5,
        points: args.points ?? 0,
      })
    }
  },
})

export const getLeaderboard = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("userProgress").collect()
    return all.sort((a, b) => b.points - a.points).slice(0, 10)
  },
})
