import { v } from "convex/values"
import { query, internalMutation, internalQuery } from "./_generated/server"

export const list = query({
  args: { notebookId: v.id("notebooks") },
  handler: async (ctx, { notebookId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []
    return ctx.db
      .query("chatMessages")
      .withIndex("by_notebook_time", (q) => q.eq("notebookId", notebookId))
      .collect()
  },
})

export const storeMessages = internalMutation({
  args: {
    notebookId: v.id("notebooks"),
    userId: v.string(),
    userMessage: v.string(),
    assistantMessage: v.string(),
    sources: v.array(
      v.object({
        documentTitle: v.string(),
        chunkIndex: v.number(),
        snippet: v.string(),
      })
    ),
  },
  handler: async (
    ctx,
    { notebookId, userId, userMessage, assistantMessage, sources }
  ) => {
    const now = Date.now()
    await ctx.db.insert("chatMessages", {
      notebookId,
      userId,
      role: "user",
      content: userMessage,
      createdAt: now,
    })
    await ctx.db.insert("chatMessages", {
      notebookId,
      userId,
      role: "assistant",
      content: assistantMessage,
      sources: sources.length > 0 ? sources : undefined,
      createdAt: now + 1,
    })
  },
})

export const getChunk = internalQuery({
  args: { chunkId: v.id("documentChunks") },
  handler: async (ctx, { chunkId }) => ctx.db.get(chunkId),
})

export const getDocument = internalQuery({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => ctx.db.get(documentId),
})
