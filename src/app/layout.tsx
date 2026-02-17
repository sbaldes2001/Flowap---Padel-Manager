import type { Metadata } from "next"
import { Inter, Outfit } from "next/font/google"
import { Providers } from "@/components/providers"
import "./globals.css"
import { cn } from "@/lib/utils"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" })

export const metadata: Metadata = {
  title: "Flowap Padel Manager",
  description: "Sistema de gestión para clubes de pádel",
  icons: {
    icon: "/fp-logo.png",
    shortcut: "/fp-logo.png",
    apple: "/fp-logo.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={cn(inter.variable, outfit.variable, "min-h-screen bg-background font-sans antialiased")}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
