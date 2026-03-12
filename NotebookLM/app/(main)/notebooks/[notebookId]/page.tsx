"use client"

import { useParams } from "next/navigation"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { DocumentList } from "@/components/document-list"
import { DocumentUploader } from "@/components/document-uploader"
import { ChatInterface } from "@/components/chat-interface"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export default function NotebookPage() {
  const { notebookId } = useParams<{ notebookId: string }>()
  const id = notebookId as Id<"notebooks">

  const notebook = useQuery(api.notebooks.get, { id })
  const documents = useQuery(api.documents.list, { notebookId: id })
  const messages = useQuery(api.chat.list, { notebookId: id })

  if (notebook === undefined || documents === undefined || messages === undefined) {
    return (
      <div className="h-full flex flex-col lg:flex-row">
        <div className="w-full lg:w-[300px] lg:min-w-[300px] border-r p-4 space-y-4">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-[120px] rounded-lg" />
          <Skeleton className="h-px w-full" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="h-5 w-48 mt-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Left sidebar: Documents */}
      <div className="w-full lg:w-[300px] lg:min-w-[300px] border-r p-4 flex flex-col gap-4">
        <h2 className="font-semibold text-lg text-neutral-700 dark:text-neutral-200">
          {notebook?.title}
        </h2>
        <DocumentUploader notebookId={id} />
        <Separator />
        <DocumentList documents={documents} />
      </div>

      {/* Right: Chat area */}
      <div className="flex-1 flex flex-col h-full min-h-0">
        <ChatInterface
          notebookId={id}
          messages={messages}
          hasDocuments={documents.some((d) => d.status === "ready")}
        />
      </div>
    </div>
  )
}
