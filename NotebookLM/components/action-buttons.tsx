"use client"

import { BookOpen, FileText, HelpCircle, Lightbulb } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const actions = [
  {
    type: "summarize",
    label: "Summarize",
    icon: FileText,
    color:
      "border-blue-300 text-blue-600 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/50",
  },
  {
    type: "study_notes",
    label: "Study Notes",
    icon: BookOpen,
    color:
      "border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/50",
  },
  {
    type: "quiz",
    label: "Quiz",
    icon: HelpCircle,
    color:
      "border-amber-300 text-amber-600 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-400 dark:hover:bg-amber-950/50",
  },
  {
    type: "explain_simple",
    label: "Explain Simply",
    icon: Lightbulb,
    color:
      "border-violet-300 text-violet-600 hover:bg-violet-50 dark:border-violet-700 dark:text-violet-400 dark:hover:bg-violet-950/50",
  },
]

export function ActionButtons({
  onAction,
  disabled,
}: {
  onAction: (type: string) => void
  disabled: boolean
}) {
  return (
    <div className="flex gap-2 px-4 py-3 border-t bg-background/80 backdrop-blur-sm overflow-x-auto">
      {actions.map(({ type, label, icon: Icon, color }) => (
        <Button
          key={type}
          variant="outline"
          size="sm"
          onClick={() => onAction(type)}
          disabled={disabled}
          className={cn(
            "flex-shrink-0 rounded-full border-2 font-medium transition-all",
            "hover:scale-105 active:scale-95",
            color
          )}
        >
          <Icon className="h-4 w-4 mr-1.5" />
          {label}
        </Button>
      ))}
    </div>
  )
}
