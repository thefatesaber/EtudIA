import { Skeleton } from "@/components/ui/skeleton"

export default function NotebookLoading() {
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
