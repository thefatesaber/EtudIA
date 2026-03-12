import { v } from "convex/values"
import {
  query,
  mutation,
  internalMutation,
  internalQuery,
} from "./_generated/server"

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    return ctx.storage.generateUploadUrl()
  },
})

export const create = mutation({
  args: {
    notebookId: v.id("notebooks"),
    title: v.string(),
    fileId: v.id("_storage"),
    mimeType: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    return ctx.db.insert("documents", {
      ...args,
      userId: identity.subject,
      status: "processing",
      createdAt: Date.now(),
    })
  },
})

export const list = query({
  args: { notebookId: v.id("notebooks") },
  handler: async (ctx, { notebookId }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return []
    return ctx.db
      .query("documents")
      .withIndex("by_notebook", (q) => q.eq("notebookId", notebookId))
      .collect()
  },
})

export const remove = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")
    const doc = await ctx.db.get(id)
    if (!doc || doc.userId !== identity.subject) throw new Error("Not found")

    const chunks = await ctx.db
      .query("documentChunks")
      .withIndex("by_document", (q) => q.eq("documentId", id))
      .collect()
    for (const chunk of chunks) await ctx.db.delete(chunk._id)

    await ctx.storage.delete(doc.fileId)
    await ctx.db.delete(id)
  },
})

export const getById = internalQuery({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    return ctx.db.get(documentId)
  },
})

export const storeChunks = internalMutation({
  args: {
    documentId: v.id("documents"),
    notebookId: v.id("notebooks"),
    chunks: v.array(
      v.object({
        content: v.string(),
        chunkIndex: v.number(),
        embedding: v.array(v.float64()),
      })
    ),
  },
  handler: async (ctx, { documentId, notebookId, chunks }) => {
    for (const chunk of chunks) {
      await ctx.db.insert("documentChunks", {
        documentId,
        notebookId,
        ...chunk,
      })
    }
    await ctx.db.patch(documentId, {
      status: "ready" as const,
      chunkCount: chunks.length,
    })
  },
})

export const markError = internalMutation({
  args: { documentId: v.id("documents"), errorMessage: v.string() },
  handler: async (ctx, { documentId, errorMessage }) => {
    await ctx.db.patch(documentId, {
      status: "error" as const,
      errorMessage,
    })
  },
})
