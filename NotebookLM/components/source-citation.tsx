"use client"

import { FileText } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface Source {
  documentTitle: string
  chunkIndex: number
  snippet: string
}

export function SourceCitation({
  source,
  index,
}: {
  source: Source
  index: number
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                     text-[11px] font-medium
                     bg-violet-100 text-violet-700 hover:bg-violet-200
                     dark:bg-violet-900/30 dark:text-violet-300 dark:hover:bg-violet-900/50
                     transition-colors cursor-pointer"
        >
          <FileText className="h-3 w-3" />
          {source.documentTitle.length > 20
            ? source.documentTitle.slice(0, 20) + "..."
            : source.documentTitle}
          <span className="opacity-60">§{source.chunkIndex + 1}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[300px]">
        <p className="text-xs leading-relaxed">{source.snippet}</p>
      </TooltipContent>
    </Tooltip>
  )
}
