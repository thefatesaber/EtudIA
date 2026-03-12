"use client"

import { useState, useRef, useEffect } from "react"
import { useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id, Doc } from "@/convex/_generated/dataModel"
import { toast } from "sonner"
import { MessageSquare, Bot } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChatMessage } from "./chat-message"
import { ChatInput } from "./chat-input"
import { ActionButtons } from "./action-buttons"

export function ChatInterface({
  notebookId,
  messages,
  hasDocuments,
}: {
  notebookId: Id<"notebooks">
  messages: Doc<"chatMessages">[]
  hasDocuments: boolean
}) {
  const [isLoading, setIsLoading] = useState(false)
  const sendMessage = useAction(api.chatActions.send)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length])

  const handleSend = async (message: string, actionType?: string) => {
    if (!hasDocuments) {
      toast.error("Upload at least one document first")
      return
    }
    setIsLoading(true)
    try {
      await sendMessage({
        notebookId,
        message: message || "Analyze the documents",
        actionType: actionType as any,
      })
    } catch (err: any) {
      toast.error(err.message || "Failed to send message")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <ScrollArea className="flex-1 p-4">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8 py-20">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 flex items-center justify-center mb-4">
              <MessageSquare className="h-8 w-8 text-violet-500 dark:text-violet-400" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              Ask anything about your documents
            </h3>
            <p className="text-sm text-muted-foreground max-w-[300px]">
              Upload documents to get started, then ask questions or use the
              quick actions below.
            </p>
          </div>
        ) : (
          <div className="space-y-6 max-w-[900px] mx-auto">
            {messages.map((msg) => (
              <ChatMessage key={msg._id} message={msg} />
            ))}

            {isLoading && (
              <div className="flex justify-start gap-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800 px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                    <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </ScrollArea>

      {/* Action buttons */}
      <ActionButtons
        onAction={(type) => handleSend("", type)}
        disabled={isLoading || !hasDocuments}
      />

      {/* Input */}
      <ChatInput
        onSend={(msg) => handleSend(msg)}
        isLoading={isLoading}
        disabled={!hasDocuments}
      />
    </div>
  )
}
