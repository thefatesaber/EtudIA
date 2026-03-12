import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { Nunito } from "next/font/google"

import "./globals.css"
import { ConvexClientProvider } from "@/components/convex-client-provider"
import { ExitModal } from "@/components/modals/exit-modal"
import { HeartsModal } from "@/components/modals/hearts-modal"
import { PracticeModal } from "@/components/modals/practice-modal"
import { Toaster } from "@/components/ui/sonner"

const font = Nunito({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "EtudIA",
  description: "Learn, practice, and master your subjects with EtudIA.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="fr">
        <body className={font.className}>
          <ConvexClientProvider>
            <Toaster />
            <ExitModal />
            <HeartsModal />
            <PracticeModal />
            {children}
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
