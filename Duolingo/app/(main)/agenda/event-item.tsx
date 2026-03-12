"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Check, Trash2 } from "lucide-react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"

const TYPE_CONFIG = {
  exam:       { label: "Examen",   color: "bg-red-500",    bg: "bg-red-50",    border: "border-red-200" },
  assignment: { label: "Travail",  color: "bg-orange-500", bg: "bg-orange-50", border: "border-orange-200" },
  study:      { label: "Révision", color: "bg-blue-500",   bg: "bg-blue-50",   border: "border-blue-200" },
  reminder:   { label: "Rappel",   color: "bg-purple-500", bg: "bg-purple-50", border: "border-purple-200" },
  other:      { label: "Autre",    color: "bg-gray-400",   bg: "bg-gray-50",   border: "border-gray-200" },
} as const

type EventType = keyof typeof TYPE_CONFIG

type Props = {
  id: Id<"agendaEvents">
  title: string
  description?: string | null
  date: string
  time?: string | null
  type: string
  courseTitle?: string | null
  completed: boolean
}

export const EventItem = ({ id, title, description, date, time, type, courseTitle, completed }: Props) => {
  const [loading, setLoading] = useState(false)
  const completeEvent = useMutation(api.agenda.complete)
  const removeEvent = useMutation(api.agenda.remove)
  const cfg = TYPE_CONFIG[type as EventType] ?? TYPE_CONFIG.other

  const displayDate = new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
    weekday: "short", day: "numeric", month: "short",
  })

  const handleComplete = async () => {
    setLoading(true)
    try { await completeEvent({ id }); toast.success("Fait !") }
    catch { toast.error("Erreur") }
    finally { setLoading(false) }
  }

  const handleDelete = async () => {
    setLoading(true)
    try { await removeEvent({ id }); toast.success("Supprimé.") }
    catch { toast.error("Erreur") }
    finally { setLoading(false) }
  }

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border-2 ${cfg.bg} ${cfg.border} ${completed ? "opacity-50" : ""}`}>
      <div className={`mt-1 size-3 rounded-full shrink-0 ${cfg.color}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full text-white ${cfg.color}`}>{cfg.label}</span>
          {courseTitle && <span className="text-xs text-slate-500 font-medium">{courseTitle}</span>}
        </div>
        <p className={`font-bold text-sm mt-0.5 ${completed ? "line-through text-slate-400" : "text-slate-700"}`}>{title}</p>
        {description && <p className="text-xs text-slate-500 mt-0.5 truncate">{description}</p>}
        <p className="text-xs text-slate-400 mt-1">{displayDate}{time ? ` · ${time}` : ""}</p>
      </div>
      {!completed && (
        <div className="flex gap-1 shrink-0">
          <button onClick={handleComplete} disabled={loading} className="size-7 rounded-full bg-green-100 hover:bg-green-200 flex items-center justify-center text-green-600 transition" title="Marquer comme fait">
            <Check className="size-4" />
          </button>
          <button onClick={handleDelete} disabled={loading} className="size-7 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-500 transition" title="Supprimer">
            <Trash2 className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
