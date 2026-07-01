"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "@/lib/firebase/auth"
import { useAuth } from "@/providers/AuthProvider"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm]   = useState({ email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  // Si ya está autenticado, redirige directo
  useEffect(() => {
    if (!authLoading && user) router.replace("/")
  }, [user, authLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await signIn(form.email, form.password)
      router.replace("/")
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? ""
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        setError("Correo o contraseña incorrectos.")
      } else if (code === "auth/too-many-requests") {
        setError("Demasiados intentos. Intenta más tarde.")
      } else {
        setError("Error al iniciar sesión. Verifica tu conexión.")
      }
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--ani-background)" }}>
        <span className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: "rgba(0,112,192,0.15)", borderTopColor: "var(--ani-primary)" }} />
      </div>
    )
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: "var(--ani-background)" }}
    >
      {/* Fondo atmosferico */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at top right, rgba(224,227,229,0.4) 0%, transparent 60%), radial-gradient(ellipse at bottom left, rgba(229,238,255,0.5) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(#000 0.5px, transparent 0.5px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full" style={{ backgroundColor: "rgba(0,0,0,0.03)", filter: "blur(120px)" }} />
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full" style={{ backgroundColor: "rgba(224,227,229,0.2)", filter: "blur(100px)" }} />
      </div>

      <main className="relative z-10 w-full max-w-md px-6 flex flex-col items-center">

        {/* Branding */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-black tracking-tighter mb-2" style={{ color: "var(--ani-primary)" }}>
            ANISpace
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--ani-on-surface-variant)" }}>
            Sistema de Reservas Profesional
          </p>
        </div>

        {/* Card */}
        <section className="glass-panel w-full p-10 rounded-xl shadow-2xl">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-1" style={{ color: "var(--ani-primary)" }}>Bienvenido</h2>
            <p className="text-base" style={{ color: "var(--ani-on-surface-variant)" }}>Ingresa tus credenciales para continuar.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold" style={{ color: "var(--ani-on-surface-variant)" }}>Email</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px]" style={{ color: form.email ? "var(--ani-primary)" : "var(--ani-outline-variant)" }}>mail</span>
                <input
                  type="email"
                  placeholder="nombre@ani.gov.co"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 bg-white border rounded-lg text-base outline-none transition-all"
                  style={{ borderColor: "var(--ani-outline-variant)", color: "var(--ani-on-surface)" }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--ani-primary)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--ani-outline-variant)")}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-semibold" style={{ color: "var(--ani-on-surface-variant)" }}>Contraseña</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[20px]" style={{ color: form.password ? "var(--ani-primary)" : "var(--ani-outline-variant)" }}>lock</span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="w-full pl-10 pr-12 py-3 bg-white border rounded-lg text-base outline-none transition-all"
                  style={{ borderColor: "var(--ani-outline-variant)", color: "var(--ani-on-surface)" }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--ani-primary)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--ani-outline-variant)")}
                />
                <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--ani-outline-variant)" }}>
                  <span className="material-symbols-outlined text-[20px]">{showPassword ? "visibility_off" : "visibility"}</span>
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg" style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca" }}>
                <span className="material-symbols-outlined text-[18px]" style={{ color: "#ef4444" }}>error</span>
                <p className="text-sm" style={{ color: "#ef4444" }}>{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-lg text-xs font-black uppercase tracking-widest transition-all hover:opacity-90 active:scale-[0.98] shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: "var(--ani-primary)", color: "var(--ani-on-primary)" }}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando…
                </>
              ) : "Entrar"}
            </button>
          </form>
        </section>

        <footer className="mt-8">
          <p className="text-xs opacity-50 text-center" style={{ color: "var(--ani-on-surface-variant)" }}>
            © {new Date().getFullYear()} Agencia Nacional de Infraestructura
          </p>
        </footer>
      </main>
    </div>
  )
}
