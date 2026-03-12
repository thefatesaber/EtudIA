import { v } from "convex/values"
import { query, mutation } from "./_generated/server"

export const list = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []
    return ctx.db
      .query("notebooks")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .collect()
  },
})

export const get = query({
  args: { id: v.id("notebooks") },
  handler: async (ctx, { id }) => {
    return ctx.db.get(id)
  },
})

export const create = mutation({
  args: { title: v.string() },
  handler: async (ctx, { title }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    return ctx.db.insert("notebooks", {
      userId: identity.subject,
      title,
      createdAt: Date.now(),
    })
  },
})

export const remove = mutation({
  args: { id: v.id("notebooks") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const notebook = await ctx.db.get(id)
    if (!notebook || notebook.userId !== identity.subject)
      throw new Error("Not found")

    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_notebook", (q) => q.eq("notebookId", id))
      .collect()
    for (const msg of messages) await ctx.db.delete(msg._id)

    const chunks = await ctx.db
      .query("documentChunks")
      .withIndex("by_notebook", (q) => q.eq("notebookId", id))
      .collect()
    for (const chunk of chunks) await ctx.db.delete(chunk._id)

    const docs = await ctx.db
      .query("documents")
      .withIndex("by_notebook", (q) => q.eq("notebookId", id))
      .collect()
    for (const doc of docs) {
      await ctx.storage.delete(doc.fileId)
      await ctx.db.delete(doc._id)
    }

    await ctx.db.delete(id)
  },
})

export const rename = mutation({
  args: { id: v.id("notebooks"), title: v.string() },
  handler: async (ctx, { id, title }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const notebook = await ctx.db.get(id)
    if (!notebook || notebook.userId !== identity.subject)
      throw new Error("Not found")
    await ctx.db.patch(id, { title })
  },
})
