"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const NAV_ITEMS = [
  { href: "/", icon: "calendar_month", label: "Ver Reservas" },
  { href: "/salas", icon: "meeting_room", label: "Salas" },
  { href: "/reportes", icon: "summarize", label: "Reportes" },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="liquid-glass-pill fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-stretch rounded-2xl overflow-hidden">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative z-10 flex flex-col items-center justify-center gap-1 px-6 md:px-7 h-14 md:h-16 transition-all hover:bg-white/20"
            style={{
              color: isActive ? "var(--active-nav-color, var(--ani-primary))" : "var(--ani-on-surface-variant)",
              fontWeight: isActive ? 700 : 500,
            }}
          >
            {/* Indicador activo — punto inferior en mobile, barra superior en desktop */}
            {isActive && (
              <>
                <span
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full md:hidden"
                  style={{ backgroundColor: "var(--active-nav-color, var(--ani-primary))" }}
                />
                <span
                  className="absolute top-0 left-4 right-4 h-0.5 rounded-b-full hidden md:block"
                  style={{ backgroundColor: "var(--active-nav-color, var(--ani-primary))" }}
                />
              </>
            )}
            <span
              className="material-symbols-outlined text-[24px] md:text-[22px]"
              style={{
                fontVariationSettings: isActive ? "'FILL' 1, 'wght' 700" : "'FILL' 0, 'wght' 500",
              }}
            >
              {item.icon}
            </span>
            {/* Label solo en desktop */}
            <span className="hidden md:block text-[11px]">{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
