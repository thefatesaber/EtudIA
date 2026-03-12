"use client"

import { useState, useRef, useEffect } from "react"
import { SendHorizonal, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ChatInput({
  onSend,
  isLoading,
  disabled,
}: {
  onSend: (message: string) => void
  isLoading: boolean
  disabled: boolean
}) {
  const [message, setMessage] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 120) + "px"
    }
  }, [message])

  const handleSend = () => {
    if (!message.trim() || isLoading || disabled) return
    onSend(message.trim())
    setMessage("")
  }

  return (
    <div className="border-t bg-background px-4 py-3">
      <div className="flex items-end gap-2 max-w-[900px] mx-auto">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            placeholder={
              disabled
                ? "Upload documents to start chatting..."
                : "Ask about your documents..."
            }
            rows={1}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            disabled={disabled}
            className="w-full resize-none rounded-xl border border-input bg-muted/30 dark:bg-muted/20
                       px-4 py-3 text-sm
                       focus:outline-none focus:ring-2 focus:ring-primary/20 dark:focus:ring-primary/30 focus:border-primary
                       placeholder:text-muted-foreground/60
                       min-h-[48px] max-h-[120px]
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all"
          />
        </div>
        <Button
          size="icon"
          disabled={!message.trim() || isLoading || disabled}
          onClick={handleSend}
          className="h-[48px] w-[48px] rounded-xl bg-primary hover:bg-primary/90
                     transition-all hover:scale-105 active:scale-95"
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <SendHorizonal className="h-5 w-5" />
          )}
        </Button>
      </div>
    </div>
  )
}
