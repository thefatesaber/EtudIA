"use client"

import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Doc } from "@/convex/_generated/dataModel"
import {
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function DocumentList({
  documents,
}: {
  documents: Doc<"documents">[]
}) {
  const removeDocument = useMutation(api.documents.remove)

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No documents yet</p>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="space-y-1">
        {documents.map((doc) => (
          <div
            key={doc._id}
            className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-muted/50 group transition-colors"
          >
            <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm truncate flex-1">{doc.title}</span>

            {doc.status === "processing" && (
              <Loader2 className="h-4 w-4 text-amber-500 dark:text-amber-400 animate-spin flex-shrink-0" />
            )}
            {doc.status === "ready" && (
              <CheckCircle2 className="h-4 w-4 text-green-500 dark:text-green-400 flex-shrink-0" />
            )}
            {doc.status === "error" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0 cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">{doc.errorMessage || "Error"}</p>
                </TooltipContent>
              </Tooltip>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={async (e) => {
                e.stopPropagation()
                try {
                  await removeDocument({ id: doc._id })
                  toast.success(`Deleted ${doc.title}`)
                } catch {
                  toast.error("Failed to delete document")
                }
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </TooltipProvider>
  )
}
