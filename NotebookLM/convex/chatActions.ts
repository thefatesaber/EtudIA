"use node"

import { v } from "convex/values"
import { action } from "./_generated/server"
import { internal } from "./_generated/api"

function getSystemPrompt(actionType?: string): string {
  const base = `You are an AI study assistant that answers questions strictly using the provided document excerpts.
If the answer is not in the documents, clearly state that the information is not available in the uploaded documents.
When answering, cite your sources using [Source N] notation.
Be clear, concise, and helpful for students.`

  if (actionType === "quiz") {
    return (
      base +
      "\nYou are generating quiz questions. Create clear, educational questions with multiple choice answers."
    )
  }
  if (actionType === "explain_simple") {
    return (
      base +
      "\nExplain concepts as if talking to a 12-year-old. Use simple language, analogies, and examples."
    )
  }
  return base
}

function getActionPrompt(actionType: string, context: string): string {
  switch (actionType) {
    case "summarize":
      return `Based on the following document excerpts, provide a comprehensive summary covering the main topics and key points.\n\n${context}`
    case "study_notes":
      return `Based on the following document excerpts, create organized study notes with:\n- Key concepts and definitions\n- Important facts\n- Relationships between ideas\n- Bullet points for easy review\n\n${context}`
    case "quiz":
      return `Based on the following document excerpts, generate 5 quiz questions. For each question:\n- Write the question\n- Provide 4 multiple choice options (A, B, C, D)\n- Mark the correct answer\n- Briefly explain why it's correct\n\n${context}`
    case "explain_simple":
      return `Based on the following document excerpts, explain the main concepts in very simple terms, as if explaining to a 12-year-old. Use analogies and everyday examples.\n\n${context}`
    default:
      return context
  }
}

async function generateSingleEmbedding(
  text: string,
  apiKey: string
): Promise<number[]> {
  const response = await fetch("https://openrouter.ai/api/v1/embeddings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/text-embedding-3-small",
      input: text,
    }),
  })
  if (!response.ok)
    throw new Error(`Embedding error: ${await response.text()}`)
  const data = await response.json()
  return data.data[0].embedding
}

export const send = action({
  args: {
    notebookId: v.id("notebooks"),
    message: v.string(),
    actionType: v.optional(
      v.union(
        v.literal("summarize"),
        v.literal("study_notes"),
        v.literal("quiz"),
        v.literal("explain_simple")
      )
    ),
  },
  handler: async (ctx, { notebookId, message, actionType }) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) throw new Error("Not authenticated")

    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
    if (!OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY not set")

    const MODEL =
      process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-001"

    const queryText = actionType
      ? `${actionType} the documents`
      : message

    const queryEmbedding = await generateSingleEmbedding(
      queryText,
      OPENROUTER_API_KEY
    )

    const results = await ctx.vectorSearch("documentChunks", "by_embedding", {
      vector: queryEmbedding,
      limit: 8,
      filter: (q: any) => q.eq("notebookId", notebookId),
    })

    const sources: {
      documentTitle: string
      chunkIndex: number
      snippet: string
      content: string
    }[] = []
    for (const result of results) {
      const chunk = await ctx.runQuery(internal.chat.getChunk, {
        chunkId: result._id,
      })
      if (chunk) {
        const doc = await ctx.runQuery(internal.chat.getDocument, {
          documentId: chunk.documentId,
        })
        sources.push({
          documentTitle: doc?.title || "Unknown",
          chunkIndex: chunk.chunkIndex,
          snippet: chunk.content.slice(0, 200),
          content: chunk.content,
        })
      }
    }

    const systemPrompt = getSystemPrompt(actionType ?? undefined)
    const contextBlock = sources
      .map(
        (s, i) =>
          `[Source ${i + 1}: "${s.documentTitle}", section ${s.chunkIndex + 1}]\n${s.content}`
      )
      .join("\n\n---\n\n")

    const userPrompt = actionType
      ? getActionPrompt(actionType, contextBlock)
      : `Context from uploaded documents:\n\n${contextBlock}\n\n---\n\nUser question: ${message}`

    const llmResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          max_tokens: 2000,
          temperature: 0.3,
        }),
      }
    )

    if (!llmResponse.ok) {
      const err = await llmResponse.text()
      throw new Error(`LLM API error: ${err}`)
    }

    const llmData = await llmResponse.json()
    const assistantMessage =
      llmData.choices[0]?.message?.content || "No response generated."

    await ctx.runMutation(internal.chat.storeMessages, {
      notebookId,
      userId: identity.subject,
      userMessage: actionType ? `[${actionType}] ${message}` : message,
      assistantMessage,
      sources: sources.map(({ documentTitle, chunkIndex, snippet }) => ({
        documentTitle,
        chunkIndex,
        snippet,
      })),
    })

    return { content: assistantMessage, sources }
  },
})
