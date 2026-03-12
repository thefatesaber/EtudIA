"use client"

import { Bot } from "lucide-react"
import { Doc } from "@/convex/_generated/dataModel"
import { SourceCitation } from "./source-citation"
import {
  TooltipProvider,
} from "@/components/ui/tooltip"

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function ChatMessage({
  message,
}: {
  message: Doc<"chatMessages">
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] lg:max-w-[70%] rounded-2xl rounded-br-sm bg-blue-600 dark:bg-blue-500 text-white px-4 py-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
          <span className="text-[10px] opacity-60 mt-1 block text-right">
            {formatTime(message.createdAt)}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-start gap-3">
      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1">
        <Bot className="h-4 w-4 text-white" />
      </div>

      <div className="max-w-[80%] lg:max-w-[70%]">
        <div className="rounded-2xl rounded-tl-sm bg-slate-100 dark:bg-slate-800 px-4 py-3">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>

        {message.sources && message.sources.length > 0 && (
          <TooltipProvider>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {message.sources.map((source, i) => (
                <SourceCitation key={i} source={source} index={i + 1} />
              ))}
            </div>
          </TooltipProvider>
        )}

        <span className="text-[10px] text-muted-foreground mt-1 block">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  )
}
