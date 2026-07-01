"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSidebar } from "@/providers/SidebarProvider"

const NAV_ITEMS = [
  { href: "/", icon: "home", label: "Ver Reservas" },
  { href: "/calendario", icon: "calendar_today", label: "Reservas" },
  { href: "/salas", icon: "meeting_room", label: "Salas" },
  { href: "/reportes", icon: "bar_chart", label: "Reportes" },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { collapsed, toggle } = useSidebar()

  return (
    <aside
      className={`fixed left-0 top-0 h-screen flex flex-col glass-sidebar border-r border-white/20 shadow-2xl z-50 transition-[width] duration-300 overflow-hidden ${
        collapsed ? "w-14" : "w-52"
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center shrink-0 ${
          collapsed ? "justify-center px-0 pt-5 pb-6" : "justify-between px-5 pt-6 pb-8"
        }`}
      >
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-lg font-bold tracking-tight whitespace-nowrap" style={{ color: "var(--ani-primary)" }}>
              ANISpace
            </h1>
            <p className="text-[10px] mt-0.5 opacity-60 whitespace-nowrap" style={{ color: "var(--ani-on-surface-variant)" }}>
              Sistema de Reservas
            </p>
          </div>
        )}
        <button
          onClick={toggle}
          className="p-1.5 rounded-lg transition-colors hover:opacity-70 shrink-0"
          style={{ color: "var(--ani-on-surface-variant)" }}
          title={collapsed ? "Expandir menú" : "Colapsar menú"}
        >
          <span className="material-symbols-outlined text-[22px]">
            {collapsed ? "chevron_right" : "chevron_left"}
          </span>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={`flex items-center rounded-lg text-sm font-medium transition-all duration-150 ${
                collapsed ? "justify-center p-3" : "gap-3 px-4 py-3"
              } ${
                isActive ? "font-bold border-r-2 border-black" : "hover:opacity-70"
              }`}
              style={{
                color: isActive ? "var(--ani-primary)" : "var(--ani-on-surface-variant)",
                backgroundColor: isActive ? "rgba(224,227,229,0.3)" : "transparent",
              }}
            >
              <span
                className="material-symbols-outlined text-[22px] shrink-0"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="mt-auto shrink-0 mx-2 mb-3">
        {!collapsed ? (
          <div className="pt-4 border-t border-[var(--ani-outline-variant)]/30 px-2">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--ani-surface-container)" }}
              >
                <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--ani-primary)" }}>
                  person
                </span>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate" style={{ color: "var(--ani-on-surface)" }}>
                  Admin ANI
                </p>
                <p className="text-[10px] truncate" style={{ color: "var(--ani-on-surface-variant)" }}>
                  admin@ani.gov.co
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "var(--ani-surface-container)" }}
            >
              <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--ani-primary)" }}>
                person
              </span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
