"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { ROOMS } from "@/lib/constants/rooms"
import type { IReservation, RoomId } from "@/lib/types"
import { useReservationsRange } from "@/hooks/useReservations"

// ─── Natural language maps ────────────────────────────────────────────────────

const ROOM_ALIASES: Partial<Record<string, RoomId>> = {
  "auditorio": "auditorio",
  "sala 1": "sala-1", "sala1": "sala-1", "s1": "sala-1",
  "sala 2": "sala-2", "sala2": "sala-2", "s2": "sala-2",
  "bienestar": "bienestar",
}
const DAY_NAMES: Record<string, number> = {
  domingo: 0, lunes: 1, martes: 2,
  "miércoles": 3, miercoles: 3, jueves: 4, viernes: 5,
  "sábado": 6, sabado: 6,
}
const MONTH_NAMES: Record<string, number> = {
  enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
  julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
}
const MEETING_ICONS: Record<string, string> = {
  audiencia: "gavel", capacitacion: "school", charla: "record_voice_over",
  "reunion-sencilla": "groups", "mesa-tecnica": "engineering",
  socializacion: "celebration", otros: "event_note",
}
const QUICK_HINTS = ["lunes", "martes", "miércoles", "jueves", "viernes", "julio", "agosto", "septiembre"]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtTime = (d: Date) =>
  d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", hour12: true })

const fmtDateFull = (d: Date) =>
  d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .replace(/^\w/, c => c.toUpperCase())

const fmtDateShort = (d: Date) =>
  d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })
    .replace(/^\w/, c => c.toUpperCase())

function getWeekOffsetForDate(date: Date): number {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const sun = (d: Date) => { const x = new Date(d); x.setDate(d.getDate() - d.getDay()); x.setHours(0, 0, 0, 0); return x }
  return Math.round((sun(date).getTime() - sun(today).getTime()) / (7 * 864e5))
}

function detectFilters(raw: string) {
  const q = raw.toLowerCase().trim()
  let roomId: RoomId | undefined, dayOfWeek: number | undefined, month: number | undefined
  let remaining = q
  for (const [a, id] of Object.entries(ROOM_ALIASES)) {
    if (q.includes(a)) { roomId = id as RoomId; remaining = remaining.replace(a, "").trim(); break }
  }
  for (const [n, num] of Object.entries(DAY_NAMES)) {
    if (q.includes(n)) { dayOfWeek = num; remaining = remaining.replace(n, "").trim(); break }
  }
  for (const [n, num] of Object.entries(MONTH_NAMES)) {
    if (q.includes(n)) { month = num; remaining = remaining.replace(n, "").trim(); break }
  }
  return { roomId, dayOfWeek, month, textQuery: remaining }
}

function applyFilters(reservations: IReservation[], raw: string, quickRoom: RoomId | "todas"): IReservation[] {
  const { roomId, dayOfWeek, month, textQuery } = detectFilters(raw)
  return reservations.filter(r => {
    if (quickRoom !== "todas" && r.room !== quickRoom) return false
    if (roomId && r.room !== roomId) return false
    if (dayOfWeek !== undefined && r.start.getDay() !== dayOfWeek) return false
    if (month !== undefined && r.start.getMonth() !== month) return false
    if (textQuery) {
      const t = textQuery
      return r.responsible.toLowerCase().includes(t) ||
        r.title.toLowerCase().includes(t) ||
        r.vicepresidency.toLowerCase().includes(t) ||
        ROOMS[r.room].label.toLowerCase().includes(t)
    }
    return true
  })
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <mark style={{ backgroundColor: "rgba(0,112,192,0.18)", color: "var(--ani-primary)", borderRadius: 3, padding: "0 2px" }}>
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  open: boolean
  onClose: () => void
  onNavigate: (weekOffset: number, room: RoomId) => void
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SearchModal({ open, onClose, onNavigate }: Props) {
  const [query, setQuery]           = useState("")
  const [quickRoom, setQuickRoom]   = useState<RoomId | "todas">("todas")
  const [hovered, setHovered]       = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: allReservations = [], isLoading } = useReservationsRange(open)

  useEffect(() => {
    if (open) { setQuery(""); setQuickRoom("todas"); setTimeout(() => inputRef.current?.focus(), 60) }
  }, [open])

  useEffect(() => {
    if (!open) return
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", fn)
    return () => document.removeEventListener("keydown", fn)
  }, [open, onClose])

  const { textQuery } = useMemo(() => detectFilters(query), [query])

  const results = useMemo(() => {
    const filtered = applyFilters(allReservations, query, quickRoom)
    return filtered.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, 35)
  }, [allReservations, query, quickRoom])

  const grouped = useMemo(() => {
    const map = new Map<string, IReservation[]>()
    for (const r of results) {
      const key = fmtDateShort(r.start)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(r)
    }
    return map
  }, [results])

  const handleSelect = (r: IReservation) => {
    onNavigate(getWeekOffsetForDate(r.start), r.room)
    onClose()
  }

  if (!open) return null

  const isEmpty = !isLoading && results.length === 0 && query.trim() !== ""
  const isBlank = !isLoading && query.trim() === ""

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-4"
      style={{ paddingTop: "8vh", backgroundColor: "rgba(8,16,28,0.55)", backdropFilter: "blur(12px)" }}
      onClick={onClose}
    >
      <div
        className="w-full flex flex-col"
        style={{
          maxWidth: 620,
          maxHeight: "80vh",
          borderRadius: 20,
          backgroundColor: "#ffffff",
          boxShadow: "0 40px 100px rgba(0,0,0,0.28), 0 8px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.06)",
          overflow: "hidden",
        }}
        onClick={e => e.stopPropagation()}
      >

        {/* ─── Search input ──────────────────────────────────── */}
        <div style={{ padding: "20px 20px 16px", borderBottom: "1.5px solid rgba(0,0,0,0.07)" }}>
          <div
            className="flex items-center gap-3 rounded-2xl px-4"
            style={{
              backgroundColor: "rgba(0,0,0,0.04)",
              border: "1.5px solid rgba(0,112,192,0.18)",
              height: 56,
            }}
          >
            <span className="material-symbols-outlined text-[22px] shrink-0" style={{ color: "var(--ani-primary)" }}>
              search
            </span>
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar persona, sala, reunión o fecha…"
              className="flex-1 bg-transparent border-none outline-none text-base font-medium"
              style={{ color: "var(--ani-on-surface)" }}
            />
            {query ? (
              <button
                onClick={() => setQuery("")}
                className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-black/8 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--ani-on-surface-variant)" }}>close</span>
              </button>
            ) : (
              <kbd
                className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase shrink-0"
                style={{ backgroundColor: "rgba(0,0,0,0.07)", color: "var(--ani-on-surface-variant)" }}
              >
                ESC
              </kbd>
            )}
          </div>
        </div>

        {/* ─── Room filter chips ─────────────────────────────── */}
        <div
          className="flex gap-2 overflow-x-auto shrink-0"
          style={{ padding: "12px 20px", borderBottom: "1px solid rgba(0,0,0,0.06)", scrollbarWidth: "none" }}
        >
          {([["todas", "#111", "Todas las salas"]] as [string, string, string][])
            .concat((Object.keys(ROOMS) as RoomId[]).map(id => [id, ROOMS[id].color, ROOMS[id].label]))
            .map(([id, color, label]) => {
              const active = quickRoom === id
              return (
                <button
                  key={id}
                  onClick={() => setQuickRoom(id === "todas" ? "todas" : (quickRoom === id ? "todas" : id as RoomId))}
                  className="flex items-center gap-2 shrink-0 font-bold transition-all active:scale-95"
                  style={{
                    height: 36,
                    padding: "0 16px",
                    borderRadius: 100,
                    fontSize: 12,
                    backgroundColor: active ? color : "rgba(0,0,0,0.05)",
                    color: active ? "white" : "var(--ani-on-surface-variant)",
                    boxShadow: active ? `0 4px 14px ${color}55` : "none",
                    border: active ? "none" : "1.5px solid rgba(0,0,0,0.08)",
                  }}
                >
                  {id !== "todas" && (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: active ? "rgba(255,255,255,0.7)" : color }}
                    />
                  )}
                  {label}
                </button>
              )
            })}
        </div>

        {/* ─── Body ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center gap-4 py-20">
              <span className="w-9 h-9 border-[3px] rounded-full animate-spin"
                style={{ borderColor: "rgba(0,112,192,0.12)", borderTopColor: "var(--ani-primary)" }} />
              <p className="text-sm font-medium" style={{ color: "var(--ani-on-surface-variant)" }}>Cargando reservas…</p>
            </div>
          )}

          {/* Empty query — hint tags */}
          {isBlank && !isLoading && (
            <div style={{ padding: "20px 20px 8px" }}>
              <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}>
                Búsquedas rápidas
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_HINTS.map(hint => (
                  <button
                    key={hint}
                    onClick={() => setQuery(hint)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold capitalize transition-all hover:bg-black/6 active:scale-95"
                    style={{ fontSize: 13, backgroundColor: "rgba(0,0,0,0.04)", color: "var(--ani-on-surface)", border: "1px solid rgba(0,0,0,0.07)" }}
                  >
                    <span className="material-symbols-outlined text-[15px]" style={{ color: "var(--ani-on-surface-variant)" }}>schedule</span>
                    {hint}
                  </button>
                ))}
              </div>

              {/* Hoy */}
              {allReservations.filter(r => {
                const today = new Date(); today.setHours(0,0,0,0)
                const rDate = new Date(r.start); rDate.setHours(0,0,0,0)
                return rDate.getTime() === today.getTime()
              }).length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}>
                    Hoy
                  </p>
                  <div className="flex flex-col gap-2">
                    {allReservations
                      .filter(r => { const t = new Date(); t.setHours(0,0,0,0); const d = new Date(r.start); d.setHours(0,0,0,0); return d.getTime() === t.getTime() })
                      .slice(0, 4)
                      .map(r => <ResultCard key={r.id} r={r} textQ="" hovered={hovered} setHovered={setHovered} onSelect={handleSelect} />)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* No results */}
          {isEmpty && (
            <div className="flex flex-col items-center gap-5 py-20">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(0,0,0,0.05)" }}>
                <span className="material-symbols-outlined text-[36px]" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.4 }}>
                  search_off
                </span>
              </div>
              <div className="text-center">
                <p className="text-base font-bold mb-1" style={{ color: "var(--ani-on-surface)" }}>
                  Sin resultados
                </p>
                <p className="text-sm" style={{ color: "var(--ani-on-surface-variant)" }}>
                  No hay reuniones para &ldquo;{query}&rdquo;
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center max-w-xs">
                {["lunes", "bienestar", "julio"].map(s => (
                  <button key={s} onClick={() => setQuery(s)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold capitalize"
                    style={{ backgroundColor: "rgba(0,112,192,0.08)", color: "var(--ani-primary)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results grouped by date */}
          {!isLoading && !isBlank && !isEmpty && (
            <div style={{ padding: "8px 0 12px" }}>
              {Array.from(grouped.entries()).map(([dateLabel, items]) => (
                <div key={dateLabel}>
                  {/* Date separator */}
                  <div className="flex items-center gap-3" style={{ padding: "12px 20px 6px" }}>
                    <span className="text-[11px] font-black uppercase tracking-widest shrink-0" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.55 }}>
                      {dateLabel}
                    </span>
                    <div className="flex-1 h-px" style={{ backgroundColor: "rgba(0,0,0,0.07)" }} />
                    <span className="text-[11px] font-black shrink-0" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.4 }}>
                      {items.length}
                    </span>
                  </div>
                  {/* Cards */}
                  <div className="flex flex-col gap-1.5" style={{ padding: "0 12px" }}>
                    {items.map(r => (
                      <ResultCard key={r.id} r={r} textQ={textQuery} hovered={hovered} setHovered={setHovered} onSelect={handleSelect} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* ─── Footer ────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between shrink-0"
          style={{
            padding: "12px 20px",
            borderTop: "1px solid rgba(0,0,0,0.07)",
            backgroundColor: "rgba(0,0,0,0.015)",
          }}
        >
          <span className="text-[11px] font-medium" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.6 }}>
            {isLoading ? "Cargando…" : `${results.length} resultado${results.length !== 1 ? "s" : ""} · últimos 3 meses`}
          </span>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium hidden sm:block" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}>
              Clic para ir al calendario
            </span>
            <kbd className="text-[10px] font-black px-2 py-1 rounded-lg" style={{ backgroundColor: "rgba(0,0,0,0.06)", color: "var(--ani-on-surface-variant)" }}>
              ESC
            </kbd>
          </div>
        </div>

      </div>
    </div>
  )
}

// ─── Result Card ──────────────────────────────────────────────────────────────

function ResultCard({ r, textQ, hovered, setHovered, onSelect }: {
  r: IReservation
  textQ: string
  hovered: string | null
  setHovered: (id: string | null) => void
  onSelect: (r: IReservation) => void
}) {
  const color  = ROOMS[r.room].color
  const icon   = MEETING_ICONS[r.meetingType] ?? "event_note"
  const isHov  = hovered === r.id
  const durMin = Math.round((r.end.getTime() - r.start.getTime()) / 60000)
  const durLabel = durMin >= 60 ? `${Math.floor(durMin / 60)}h${durMin % 60 ? ` ${durMin % 60}min` : ""}` : `${durMin}min`

  return (
    <button
      onClick={() => onSelect(r)}
      onMouseEnter={() => setHovered(r.id)}
      onMouseLeave={() => setHovered(null)}
      className="w-full text-left flex items-stretch gap-0 overflow-hidden transition-all duration-150 active:scale-[0.99]"
      style={{
        borderRadius: 14,
        border: `1.5px solid ${isHov ? color + "55" : "rgba(0,0,0,0.07)"}`,
        boxShadow: isHov ? `0 8px 28px ${color}22, 0 2px 8px rgba(0,0,0,0.06)` : "0 1px 4px rgba(0,0,0,0.04)",
        backgroundColor: isHov ? `${color}05` : "white",
        transform: isHov ? "translateY(-1px)" : "translateY(0)",
      }}
    >
      {/* Color strip */}
      <div className="shrink-0 w-1 rounded-l-[12px]" style={{ backgroundColor: color }} />

      {/* Content */}
      <div className="flex-1 flex items-center gap-3 px-4 py-3.5 min-w-0">

        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}14` }}
        >
          <span
            className="material-symbols-outlined text-[20px]"
            style={{ color, fontVariationSettings: "'FILL' 1" }}
          >
            {icon}
          </span>
        </div>

        {/* Main info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold leading-snug truncate" style={{ color: "var(--ani-on-surface)" }}>
            <Highlight text={r.title} query={textQ} />
          </p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span
              className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
              style={{ backgroundColor: `${color}14`, color }}
            >
              {ROOMS[r.room].label}
            </span>
            <span className="text-[11px] font-medium truncate" style={{ color: "var(--ani-on-surface-variant)" }}>
              <Highlight text={r.responsible} query={textQ} />
            </span>
          </div>
        </div>

        {/* Time + duration */}
        <div className="text-right shrink-0 flex flex-col items-end gap-1">
          <span className="text-sm font-black" style={{ color }}>
            {fmtTime(r.start)}
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: "rgba(0,0,0,0.05)", color: "var(--ani-on-surface-variant)" }}>
            {durLabel}
          </span>
        </div>

      </div>

      {/* Hover arrow */}
      <div className="flex items-center pr-3 shrink-0">
        <span
          className="material-symbols-outlined text-[18px] transition-all duration-150"
          style={{
            color: isHov ? color : "rgba(0,0,0,0.15)",
            transform: isHov ? "translateX(2px)" : "translateX(0)",
          }}
        >
          arrow_forward_ios
        </span>
      </div>

    </button>
  )
}
