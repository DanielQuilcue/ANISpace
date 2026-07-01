"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/providers/AuthProvider"

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--ani-background)" }}>
        <div className="flex flex-col items-center gap-4">
          <span
            className="w-10 h-10 border-4 rounded-full animate-spin"
            style={{ borderColor: "rgba(0,112,192,0.15)", borderTopColor: "var(--ani-primary)" }}
          />
          <p className="text-sm font-semibold" style={{ color: "var(--ani-on-surface-variant)" }}>
            Verificando sesión…
          </p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return <>{children}</>
}
