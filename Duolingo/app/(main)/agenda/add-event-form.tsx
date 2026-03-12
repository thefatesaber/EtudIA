"use client"

import { useState } from "react"
import { toast } from "sonner"
import { PlusCircle, X } from "lucide-react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Button } from "@/components/ui/button"

const EVENT_TYPES = [
  { value: "exam",       label: "Examen",   color: "bg-red-500" },
  { value: "assignment", label: "Travail",  color: "bg-orange-500" },
  { value: "study",      label: "Révision", color: "bg-blue-500" },
  { value: "reminder",   label: "Rappel",   color: "bg-purple-500" },
  { value: "other",      label: "Autre",    color: "bg-gray-400" },
] as const

type EventType = typeof EVENT_TYPES[number]["value"]

type Props = { selectedDate: string }

export const AddEventForm = ({ selectedDate }: Props) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const createEvent = useMutation(api.agenda.create)

  const [title, setTitle] = useState("")
  const [description, setDesc] = useState("")
  const [date, setDate] = useState(selectedDate)
  const [time, setTime] = useState("")
  const [type, setType] = useState<EventType>("study")
  const [courseTitle, setCourse] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await createEvent({
        title: title.trim(),
        description: description.trim() || undefined,
        date,
        time: time || undefined,
        type,
        courseTitle: courseTitle.trim() || undefined,
      })
      toast.success("Événement ajouté !")
      setTitle(""); setDesc(""); setTime(""); setCourse("")
      setOpen(false)
    } catch {
      toast.error("Erreur lors de l'ajout")
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <Button
        onClick={() => { setDate(selectedDate); setOpen(true) }}
        className="w-full bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl h-12"
      >
        <PlusCircle className="mr-2 h-5 w-5" />
        Ajouter un événement
      </Button>
    )
  }

  return (
    <div className="border-2 border-indigo-200 rounded-2xl p-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg text-slate-700">Nouvel événement</h3>
        <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
          <X className="h-5 w-5" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input type="text" placeholder="Titre *" value={title} onChange={e => setTitle(e.target.value)} required className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400" />
        <div className="flex gap-2 flex-wrap">
          {EVENT_TYPES.map(t => (
            <button key={t.value} type="button" onClick={() => setType(t.value)}
              className={`px-3 py-1 rounded-full text-xs font-bold text-white transition ${t.color} ${type === t.value ? "ring-2 ring-offset-1 ring-slate-400" : "opacity-60"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm flex-1 focus:outline-none focus:border-indigo-400" />
          <input type="time" value={time} onChange={e => setTime(e.target.value)} className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm w-28 focus:outline-none focus:border-indigo-400" />
        </div>
        <input type="text" placeholder="Cours (ex : Mathématiques)" value={courseTitle} onChange={e => setCourse(e.target.value)} className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400" />
        <textarea placeholder="Description (optionnel)" value={description} onChange={e => setDesc(e.target.value)} rows={2} className="border-2 border-slate-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-400" />
        <Button type="submit" disabled={loading || !title.trim()} className="bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl h-10">
          {loading ? "Ajout en cours…" : "Ajouter"}
        </Button>
      </form>
    </div>
  )
}
