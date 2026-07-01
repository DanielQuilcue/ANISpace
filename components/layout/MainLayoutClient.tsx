"use client"

import Sidebar from "./Sidebar"
import TopNav from "./TopNav"
import { useSidebar } from "@/providers/SidebarProvider"

export default function MainLayoutClient({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()
  const offset = collapsed ? "ml-14" : "ml-52"

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--ani-background)" }}>
      <Sidebar />
      <TopNav />
      <main className={`${offset} mt-16 min-h-[calc(100vh-4rem)] transition-[margin] duration-300`}>
        {children}
      </main>
      <footer
        className={`${offset} py-4 px-8 flex justify-between items-center border-t transition-[margin] duration-300`}
        style={{ borderColor: "var(--ani-outline-variant)", backgroundColor: "var(--ani-surface)" }}
      >
        <p className="text-xs" style={{ color: "var(--ani-on-surface-variant)" }}>
          © 2025 ANISpace. Todos los derechos reservados.
        </p>
        <div className="flex gap-6">
          {["Soporte", "Privacidad", "Términos"].map((l) => (
            <a
              key={l}
              href="#"
              className="text-xs hover:opacity-100 opacity-70 transition-opacity"
              style={{ color: "var(--ani-on-surface-variant)" }}
            >
              {l}
            </a>
          ))}
        </div>
      </footer>
    </div>
  )
}
