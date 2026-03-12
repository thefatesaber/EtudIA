"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { AgendaPageClient } from "./page-client"

export default function AgendaPage() {
  const events = useQuery(api.agenda.list) ?? []
  return <AgendaPageClient events={events} />
}
