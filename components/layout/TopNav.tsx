"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/providers/AuthProvider"
import { signOut } from "@/lib/firebase/auth"

function getInitials(user: { displayName?: string | null; email?: string | null }): string {
  if (user.displayName) {
    const parts = user.displayName.trim().split(" ")
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase()
  }
  const email = user.email ?? ""
  const name  = email.split("@")[0]
  const parts = name.split(/[._-]/)
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase()
}

function getDisplayName(user: { displayName?: string | null; email?: string | null }): string {
  if (user.displayName) return user.displayName
  return (user.email ?? "").split("@")[0]
}

export default function TopNav() {
  const { user }    = useAuth()
  const router      = useRouter()
  const [open, setOpen] = useState(false)
  const dropRef = useRef<HTMLDivElement>(null)

  // Cierra el dropdown al hacer clic fuera
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const handleSignOut = async () => {
    setOpen(false)
    await signOut()
    router.replace("/login")
  }

  return (
    <header className="liquid-glass fixed top-0 left-0 right-0 h-14 md:h-20 flex items-center px-4 md:px-8 z-40 gap-4">

      {/* Logo + marca */}
      <div className="flex items-center gap-3 md:gap-5 flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.ani.gov.co/sites/default/files/styles/large/public/lg-ani.png?itok=WfxR1kOF"
          alt="Agencia Nacional de Infraestructura"
          className="h-8 md:h-14 w-auto object-contain"
        />
        <div className="h-5 md:h-8 w-px" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
        <span className="text-xl md:text-3xl font-black tracking-tight" style={{ color: "#000000" }}>
          ANISpace
        </span>
      </div>

      {/* Área de usuario */}
      {user && (
        <div className="relative shrink-0" ref={dropRef}>

          {/* Botón trigger */}
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-2xl transition-all active:scale-[0.97]"
            style={{
              backgroundColor: open ? "rgba(0,0,0,0.07)" : "rgba(0,0,0,0.04)",
              border: "1.5px solid rgba(0,0,0,0.09)",
            }}
          >
            {/* Avatar */}
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
              style={{ backgroundColor: "var(--ani-primary)" }}
            >
              {user.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.photoURL} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-[12px] font-black">{getInitials(user)}</span>
              )}
            </div>

            {/* Nombre */}
            <span
              className="text-sm font-semibold max-w-[120px] truncate hidden sm:block"
              style={{ color: "var(--ani-on-surface)" }}
            >
              {getDisplayName(user)}
            </span>

            {/* Chevron */}
            <span
              className="material-symbols-outlined text-[18px] transition-transform duration-200"
              style={{
                color: "var(--ani-on-surface-variant)",
                transform: open ? "rotate(180deg)" : "rotate(0deg)",
              }}
            >
              expand_more
            </span>
          </button>

          {/* Dropdown */}
          {open && (
            <div
              className="absolute right-0 top-[calc(100%+8px)] w-52 rounded-2xl overflow-hidden shadow-xl z-50"
              style={{
                backgroundColor: "white",
                border: "1px solid rgba(0,0,0,0.09)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              {/* Info del usuario */}
              <div className="px-4 py-3.5" style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                <p className="text-xs font-black truncate" style={{ color: "var(--ani-on-surface)" }}>
                  {getDisplayName(user)}
                </p>
                <p className="text-[11px] mt-0.5 truncate" style={{ color: "var(--ani-on-surface-variant)" }}>
                  {user.email}
                </p>
              </div>

              {/* Cerrar sesión */}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-colors hover:bg-red-50 active:scale-[0.98]"
                style={{ color: "#ef4444" }}
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Cerrar sesión
              </button>
            </div>
          )}

        </div>
      )}
    </header>
  )
}
