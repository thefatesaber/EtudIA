"use client"

import { useRef, useState } from "react"
import { useMutation, useAction } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const ACCEPTED_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
  "text/plain": ".txt",
  "text/markdown": ".md",
}

export function DocumentUploader({
  notebookId,
}: {
  notebookId: Id<"notebooks">
}) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const generateUploadUrl = useMutation(api.documents.generateUploadUrl)
  const createDocument = useMutation(api.documents.create)
  const processDocument = useAction(api.documentActions.processDocument)

  const handleFiles = async (files: FileList) => {
    for (const file of Array.from(files)) {
      const mimeType =
        file.type ||
        (file.name.endsWith(".md") ? "text/markdown" : "text/plain")
      if (!Object.keys(ACCEPTED_TYPES).includes(mimeType)) {
        toast.error(`Unsupported file type: ${file.name}`)
        continue
      }

      try {
        const uploadUrl = await generateUploadUrl()
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": mimeType },
          body: file,
        })
        const { storageId } = await result.json()

        const docId = await createDocument({
          notebookId,
          title: file.name,
          fileId: storageId,
          mimeType,
        })

        processDocument({ documentId: docId })
        toast.success(`Uploaded ${file.name}`)
      } catch {
        toast.error(`Failed to upload ${file.name}`)
      }
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setIsDragging(false)
        handleFiles(e.dataTransfer.files)
      }}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200",
        isDragging
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-muted-foreground/25 hover:border-primary/50"
      )}
    >
      <Upload className="mx-auto h-10 w-10 text-muted-foreground/50 mb-2" />
      <p className="text-sm text-muted-foreground">
        Drop PDF, TXT, or MD files
      </p>
      <p className="text-xs text-muted-foreground/60 mt-1">
        or click to browse
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,.md"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />
    </div>
  )
}
