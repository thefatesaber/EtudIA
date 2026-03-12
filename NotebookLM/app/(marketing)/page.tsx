import Link from "next/link"
import { FileText, MessageSquare, BookOpen, HelpCircle } from "lucide-react"

const features = [
  {
    icon: FileText,
    title: "Upload Documents",
    description: "PDF, TXT, and Markdown files supported.",
    color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
  },
  {
    icon: MessageSquare,
    title: "Ask Questions",
    description: "AI answers with source citations.",
    color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: BookOpen,
    title: "Study Notes",
    description: "Auto-generated organized notes.",
    color: "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400",
  },
  {
    icon: HelpCircle,
    title: "Quiz Yourself",
    description: "Generate quiz questions from your docs.",
    color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
  },
]

export default function MarketingPage() {
  return (
    <div className="flex flex-col min-h-full">
      <header className="h-16 border-b flex items-center justify-between px-6 lg:px-10">
        <span className="font-bold text-lg text-neutral-700 dark:text-neutral-100">
          EtudIA NotebookLM
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/notebooks"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/notebooks"
            className="inline-flex items-center px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-lg shadow-blue-500/25 transition-all"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 text-center px-6">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-violet-600 to-purple-600 dark:from-blue-400 dark:via-violet-400 dark:to-purple-400 bg-clip-text text-transparent mb-4">
            Study Smarter with AI
          </h1>
          <p className="text-lg text-muted-foreground max-w-[600px] mx-auto mb-8">
            Upload your documents and let AI help you understand, summarize, and
            create study materials.
          </p>
          <Link
            href="/notebooks"
            className="inline-flex items-center px-8 py-3 rounded-xl text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all"
          >
            Get Started for Free
          </Link>
        </section>

        <section className="py-16 px-6 max-w-[1000px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border bg-card p-6 text-center hover:shadow-lg hover:border-primary/20 transition-all"
              >
                <div
                  className={`h-12 w-12 rounded-lg ${f.color} flex items-center justify-center mx-auto mb-3`}
                >
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-6 border-t text-center text-sm text-muted-foreground">
        Built for students by EtudIA
      </footer>
    </div>
  )
}
