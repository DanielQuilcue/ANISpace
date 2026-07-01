import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import QueryProvider from "@/providers/QueryProvider"
import { AuthProvider } from "@/providers/AuthProvider"

const frutiger = localFont({
  src: [
    {
      path: "../public/fonts/Frutiger.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Frutiger_bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "ANISpace — Sistema de Reservas",
  description: "Agencia Nacional de Infraestructura — Gestión de Salas",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="light" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${frutiger.variable} font-sans antialiased min-h-screen`}
        style={{ backgroundColor: "var(--ani-background)", color: "var(--ani-on-surface)" }}
      >
        <AuthProvider>
          <QueryProvider>{children}</QueryProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
