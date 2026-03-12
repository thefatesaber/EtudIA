"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Moon, Sun } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()

  return (
    <div
      className={cn(
        "fixed left-0 top-0 w-[256px] h-full border-r bg-white dark:bg-slate-950 flex flex-col z-40",
        className
      )}
    >
      <div className="h-[50px] flex items-center px-4 border-b">
        <span className="font-bold text-lg text-neutral-700 dark:text-neutral-100">
          EtudIA NotebookLM
        </span>
      </div>

      <nav className="flex-1 p-3">
        <Link
          href="/notebooks"
          className={cn(
            "flex items-center gap-x-3 px-4 h-[48px] rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
            pathname?.startsWith("/notebooks") &&
              "bg-sky-500/15 text-sky-500 dark:bg-sky-500/10 dark:text-sky-400 font-medium"
          )}
        >
          <BookOpen className="h-5 w-5" />
          My Notebooks
        </Link>
      </nav>

      <div className="p-4 border-t flex items-center justify-between">
        <UserButton afterSignOutUrl="/" />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="h-9 w-9 rounded-lg"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
        </Button>
      </div>
    </div>
  )
}
