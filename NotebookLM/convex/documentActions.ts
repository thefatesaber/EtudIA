"use node"

import { v } from "convex/values"
import { action } from "./_generated/server"
import { internal } from "./_generated/api"

function chunkText(
  text: string,
  targetTokens: number,
  overlapTokens: number
): string[] {
  const targetChars = targetTokens * 4
  const overlapChars = overlapTokens * 4

  const paragraphs = text.split(/\n\s*\n/)
  const chunks: string[] = []
  let currentChunk = ""

  for (const para of paragraphs) {
    if (
      currentChunk.length + para.length > targetChars &&
      currentChunk.length > 0
    ) {
      chunks.push(currentChunk.trim())
      currentChunk = currentChunk.slice(-overlapChars) + "\n\n" + para
    } else {
      currentChunk += (currentChunk ? "\n\n" : "") + para
    }
  }
  if (currentChunk.trim()) chunks.push(currentChunk.trim())

  const result: string[] = []
  for (const chunk of chunks) {
    if (chunk.length > targetChars * 2) {
      const sentences = chunk.match(/[^.!?]+[.!?]+/g) || [chunk]
      let subChunk = ""
      for (const sentence of sentences) {
        if (
          subChunk.length + sentence.length > targetChars &&
          subChunk.length > 0
        ) {
          result.push(subChunk.trim())
          subChunk = subChunk.slice(-overlapChars) + sentence
        } else {
          subChunk += sentence
        }
      }
      if (subChunk.trim()) result.push(subChunk.trim())
    } else {
      result.push(chunk)
    }
  }

  return result
}

async function generateEmbeddings(
  texts: string[],
  apiKey: string
): Promise<number[][]> {
  const batchSize = 20
  const allEmbeddings: number[][] = []

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize)
    const response = await fetch("https://openrouter.ai/api/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/text-embedding-3-small",
        input: batch,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Embedding API error: ${err}`)
    }

    const data = await response.json()
    const embeddings = data.data
      .sort((a: any, b: any) => a.index - b.index)
      .map((d: any) => d.embedding)
    allEmbeddings.push(...embeddings)
  }

  return allEmbeddings
}

export const processDocument = action({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const doc = await ctx.runQuery(internal.documents.getById, { documentId })
    if (!doc) throw new Error("Document not found")

    try {
      const fileUrl = await ctx.storage.getUrl(doc.fileId)
      if (!fileUrl) throw new Error("File not found in storage")
      const response = await fetch(fileUrl)
      const buffer = await response.arrayBuffer()

      let text: string
      if (doc.mimeType === "application/pdf") {
        const pdfParse = require("pdf-parse")
        const pdfData = await pdfParse(Buffer.from(buffer))
        text = pdfData.text
      } else {
        text = new TextDecoder().decode(buffer)
      }

      if (!text.trim())
        throw new Error("No text could be extracted from document")

      const chunks = chunkText(text, 500, 50)

      const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
      if (!OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not set")

      const embeddings = await generateEmbeddings(chunks, OPENROUTER_API_KEY)

      const chunksWithEmbeddings = chunks.map((content, i) => ({
        content,
        chunkIndex: i,
        embedding: embeddings[i],
      }))

      await ctx.runMutation(internal.documents.storeChunks, {
        documentId,
        notebookId: doc.notebookId,
        chunks: chunksWithEmbeddings,
      })
    } catch (error: any) {
      await ctx.runMutation(internal.documents.markError, {
        documentId,
        errorMessage: error.message || "Processing failed",
      })
    }
  },
})
