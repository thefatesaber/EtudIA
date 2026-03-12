import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { Nunito } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"

import "./globals.css"
import { ConvexClientProvider } from "@/components/convex-client-provider"
import { Toaster } from "@/components/ui/sonner"

const font = Nunito({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "EtudIA - NotebookLM",
  description: "AI-powered document analysis and study assistant.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="fr" suppressHydrationWarning>
        <body className={font.className}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <ConvexClientProvider>
              <Toaster />
              {children}
            </ConvexClientProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
