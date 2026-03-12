"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { NotebookCard } from "@/components/notebook-card"
import { CreateNotebookDialog } from "@/components/create-notebook-dialog"
import { Plus } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

export default function NotebooksPage() {
  const notebooks = useQuery(api.notebooks.list)

  if (notebooks === undefined) {
    return (
      <div className="h-full px-6">
        <div className="flex items-center justify-between mb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full px-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-neutral-700 dark:text-neutral-200">
          My Notebooks
        </h1>
        <CreateNotebookDialog />
      </div>
      {notebooks.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground">
          <Plus className="h-12 w-12 mb-4 opacity-30" />
          <p className="text-lg mb-4">Create your first notebook</p>
          <CreateNotebookDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notebooks.map((nb, i) => (
            <NotebookCard key={nb._id} notebook={nb} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
