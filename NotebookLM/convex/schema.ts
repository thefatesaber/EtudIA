import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  notebooks: defineTable({
    userId: v.string(),
    title: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  documents: defineTable({
    notebookId: v.id("notebooks"),
    userId: v.string(),
    title: v.string(),
    fileId: v.id("_storage"),
    mimeType: v.string(),
    status: v.union(
      v.literal("uploading"),
      v.literal("processing"),
      v.literal("ready"),
      v.literal("error"),
    ),
    errorMessage: v.optional(v.string()),
    chunkCount: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_notebook", ["notebookId"])
    .index("by_user", ["userId"]),

  documentChunks: defineTable({
    documentId: v.id("documents"),
    notebookId: v.id("notebooks"),
    content: v.string(),
    chunkIndex: v.number(),
    embedding: v.array(v.float64()),
  })
    .index("by_document", ["documentId"])
    .index("by_notebook", ["notebookId"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 1536,
      filterFields: ["notebookId"],
    }),

  chatMessages: defineTable({
    notebookId: v.id("notebooks"),
    userId: v.string(),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    sources: v.optional(
      v.array(
        v.object({
          documentTitle: v.string(),
          chunkIndex: v.number(),
          snippet: v.string(),
        })
      )
    ),
    createdAt: v.number(),
  })
    .index("by_notebook", ["notebookId"])
    .index("by_notebook_time", ["notebookId", "createdAt"]),
})
