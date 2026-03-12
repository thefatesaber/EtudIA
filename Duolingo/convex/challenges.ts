import { query, mutation } from "./_generated/server"
import { v } from "convex/values"

export const getByLesson = query({
  args: { lessonId: v.id("lessons") },
  handler: async (ctx, { lessonId }) => {
    return ctx.db
      .query("challenges")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
      .collect()
  },
})

export const getOptions = query({
  args: { challengeId: v.id("challenges") },
  handler: async (ctx, { challengeId }) => {
    return ctx.db
      .query("challengeOptions")
      .withIndex("by_challenge", (q) => q.eq("challengeId", challengeId))
      .collect()
  },
})

export const getProgress = query({
  args: { challengeId: v.id("challenges") },
  handler: async (ctx, { challengeId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null
    return ctx.db
      .query("challengeProgress")
      .withIndex("by_user_challenge", (q) =>
        q.eq("userId", identity.subject).eq("challengeId", challengeId),
      )
      .first()
  },
})

export const upsertProgress = mutation({
  args: { challengeId: v.id("challenges"), completed: v.boolean() },
  handler: async (ctx, { challengeId, completed }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const existing = await ctx.db
      .query("challengeProgress")
      .withIndex("by_user_challenge", (q) =>
        q.eq("userId", identity.subject).eq("challengeId", challengeId),
      )
      .first()
    if (existing) {
      await ctx.db.patch(existing._id, { completed })
    } else {
      await ctx.db.insert("challengeProgress", {
        userId: identity.subject,
        challengeId,
        completed,
      })
    }
  },
})
