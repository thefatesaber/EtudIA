import { query, mutation } from "./_generated/server"
import { v } from "convex/values"

export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []
    return ctx.db
      .query("agendaEvents")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect()
  },
})

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    date: v.string(),
    time: v.optional(v.string()),
    type: v.union(
      v.literal("exam"),
      v.literal("assignment"),
      v.literal("study"),
      v.literal("reminder"),
      v.literal("other"),
    ),
    courseTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    return ctx.db.insert("agendaEvents", {
      userId: identity.subject,
      ...args,
      completed: false,
    })
  },
})

export const complete = mutation({
  args: { id: v.id("agendaEvents") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const event = await ctx.db.get(id)
    if (!event || event.userId !== identity.subject) throw new Error("Not found")
    await ctx.db.patch(id, { completed: true })
  },
})

export const remove = mutation({
  args: { id: v.id("agendaEvents") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const event = await ctx.db.get(id)
    if (!event || event.userId !== identity.subject) throw new Error("Not found")
    await ctx.db.delete(id)
  },
})
