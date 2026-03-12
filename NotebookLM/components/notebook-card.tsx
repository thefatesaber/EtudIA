"use client"

import { useRouter } from "next/navigation"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Doc } from "@/convex/_generated/dataModel"
import { BookOpen, FileText, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

const gradients = [
  "from-sky-400 to-blue-600",
  "from-violet-400 to-purple-600",
  "from-emerald-400 to-teal-600",
  "from-orange-400 to-red-600",
]

export function NotebookCard({
  notebook,
  index,
}: {
  notebook: Doc<"notebooks">
  index: number
}) {
  const router = useRouter()
  const removeNotebook = useMutation(api.notebooks.remove)
  const documents = useQuery(api.documents.list, { notebookId: notebook._id })
  const docCount = documents?.length ?? 0

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await removeNotebook({ id: notebook._id })
      toast.success("Notebook deleted")
    } catch {
      toast.error("Failed to delete notebook")
    }
  }

  return (
    <Card
      className="group relative cursor-pointer hover:shadow-md transition-all duration-200 hover:border-primary/30"
      onClick={() => router.push(`/notebooks/${notebook._id}`)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`h-10 w-10 rounded-lg bg-gradient-to-br ${gradients[index % 4]} flex items-center justify-center`}
            >
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="text-base font-semibold line-clamp-1">
              {notebook.title}
            </CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3" /> {docCount} documents
          </span>
          <span>
            {new Date(notebook.createdAt).toLocaleDateString("fr-FR", {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
