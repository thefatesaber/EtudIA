"use client"

import { Menu } from "lucide-react"
import { useState } from "react"
import { Sidebar } from "./sidebar"

export function MobileHeader() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 h-[50px] bg-background border-b flex items-center px-4 z-50">
        <button onClick={() => setOpen(!open)}>
          <Menu className="h-6 w-6" />
        </button>
        <span className="ml-3 font-bold text-lg">EtudIA NotebookLM</span>
      </div>
      {open && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
            onClick={() => setOpen(false)}
          />
          <Sidebar className="flex lg:hidden" />
        </>
      )}
    </>
  )
}
