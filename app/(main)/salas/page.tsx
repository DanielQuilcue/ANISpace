"use client"

import { useState, useMemo, useEffect } from "react"
import { useReservationsByWeek, useDeleteReservation } from "@/hooks/useReservations"
import type { IReservation } from "@/lib/types"
import { ROOMS, MEETING_TYPES } from "@/lib/constants/rooms"
import type { RoomId } from "@/lib/types"
import ReservationFormModal from "@/components/calendar/ReservationFormModal"
import SearchModal from "@/components/search/SearchModal"

const MEETING_TYPE_COLOR: Record<string, string> = Object.fromEntries(
  MEETING_TYPES.map((t) => [t.value, t.color])
)

// ─── Constants ────────────────────────────────────────────────────────────────

const ROOM_ORDER: RoomId[] = ["auditorio", "sala-1", "sala-2", "bienestar"]

const ROOM_ICONS: Record<RoomId, string> = {
  auditorio: "theater_comedy",
  "sala-1": "meeting_room",
  "sala-2": "room_preferences",
  bienestar: "self_improvement",
}

const HOUR_SLOTS = Array.from({ length: 13 }, (_, i) => {
  const h = i + 7
  return h < 12 ? `${String(h).padStart(2, "0")}:00 AM` : h === 12 ? "12:00 PM" : `${String(h - 12).padStart(2, "0")}:00 PM`
})

const HOUR_HEIGHT = 80
const GRID_START_HOUR = 7

interface CalEvent {
  id: string
  room: RoomId
  title: string
  responsible: string
  vp: string
  startHour: number
  endHour: number
  dayOfWeek: number
  icon: string
  meetingType: string
}

const MEETING_TYPE_ICONS: Record<string, string> = {
  audiencia:          "gavel",
  capacitacion:       "school",
  charla:             "record_voice_over",
  "reunion-sencilla": "groups",
  "mesa-tecnica":     "engineering",
  socializacion:      "celebration",
  otros:              "event_note",
}

function reservationToCalEvent(r: IReservation): CalEvent {
  const startHour = r.start.getHours() + r.start.getMinutes() / 60
  const endHour   = r.end.getHours()   + r.end.getMinutes()   / 60
  return {
    id:          r.id,
    room:        r.room,
    title:       r.title,
    responsible: r.responsible,
    vp:          r.vicepresidency,
    startHour,
    endHour,
    dayOfWeek:   r.start.getDay(),
    icon:        MEETING_TYPE_ICONS[r.meetingType] ?? "event_note",
    meetingType: r.meetingType,
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getWeekDates(offsetWeeks: number) {
  const today = new Date()
  const day = today.getDay()
  const sunday = new Date(today)
  sunday.setDate(today.getDate() - day + offsetWeeks * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + i)
    return d
  })
}

function fmtWeekRange(dates: Date[]) {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }
  const year = dates[6].getFullYear()
  return `${dates[0].toLocaleDateString("es-ES", opts)} – ${dates[6].toLocaleDateString("es-ES", opts)} ${year}`
}

const DAYS_SHORT = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"]

function fmtEventTime(h: number) {
  const hour = Math.floor(h)
  const min = Math.round((h - hour) * 60)
  const ampm = hour < 12 ? "AM" : "PM"
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
  return `${String(displayHour).padStart(2, "0")}:${String(min).padStart(2, "0")} ${ampm}`
}

function snapHour(raw: number): number {
  return Math.round(raw * 2) / 2
}

function fmtInputTime(h: number): string {
  const hour = Math.floor(h)
  const min = h % 1 >= 0.5 ? "30" : "00"
  return `${String(hour).padStart(2, "0")}:${min}`
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SalasPage() {
  const [selectedRoom, setSelectedRoom] = useState<RoomId>("auditorio")
  const [weekOffset, setWeekOffset] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [previewReservation, setPreviewReservation] = useState<IReservation | null>(null)
  const [editingReservation, setEditingReservation] = useState<IReservation | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<IReservation | null>(null)
  const [clickedTimes, setClickedTimes] = useState<{ start: string; end: string }>({ start: "", end: "" })
  const [clickedDate, setClickedDate] = useState<Date>(new Date())
  const deleteMutation = useDeleteReservation()
  const [searchOpen, setSearchOpen] = useState(false)
  const [drag, setDrag] = useState<{ startHour: number; endHour: number; dayCol: number } | null>(null)

  // ⌘K / Ctrl+K abre el buscador
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true) }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [])

  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset])
  const todayIdx = new Date().getDay()

  const { data: weekReservations = [], isLoading: isLoadingWeek } = useReservationsByWeek(
    weekDates[0],
    weekDates[6],
  )

  const allCalEvents = useMemo(
    () => weekReservations.map(reservationToCalEvent),
    [weekReservations],
  )

  const roomColor = ROOMS[selectedRoom].color
  const calendarBorderColor = "#ffffff"

  // Propagate sala color to BottomNav via CSS custom property
  useEffect(() => {
    document.documentElement.style.setProperty("--active-nav-color", roomColor)
    return () => {
      document.documentElement.style.setProperty("--active-nav-color", "#000000")
    }
  }, [roomColor])

  const filteredEvents = useMemo(
    () => allCalEvents.filter((e) => e.room === selectedRoom),
    [allCalEvents, selectedRoom],
  )

  return (
    <div
      className="px-4 md:px-8 pt-3 md:pt-8 pb-0 flex flex-col"
      style={{
        height: "calc(100vh - 3.5rem)",
        backgroundColor: "var(--ani-background)",
      }}
    >

      {/* ── Mobile header ─────────────────────────────────────── */}
      <section className="md:hidden mb-3 shrink-0 flex flex-col gap-2.5">

        {/* Row 1: HOY nav + búsqueda + Nueva — misma línea */}
        <div className="flex items-center gap-2">

          {/* Week nav */}
          <div
            className="flex items-center rounded-xl overflow-hidden shrink-0"
            style={{ border: "1.5px solid rgba(0,0,0,0.12)", backgroundColor: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
          >
            <button onClick={() => setWeekOffset((o) => o - 1)} className="flex items-center justify-center w-9 h-9 active:scale-[0.93]">
              <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--ani-on-surface)" }}>chevron_left</span>
            </button>
            <div className="w-px h-4 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
            <button
              onClick={() => setWeekOffset(0)}
              className="px-3 h-9 text-[11px] font-black uppercase tracking-widest transition-all duration-200 active:scale-[0.96]"
              style={{
                backgroundColor: weekOffset === 0 ? "var(--ani-on-surface)" : "transparent",
                color: weekOffset === 0 ? "white" : "var(--ani-on-surface)",
              }}
            >
              Hoy
            </button>
            <div className="w-px h-4 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
            <button onClick={() => setWeekOffset((o) => o + 1)} className="flex items-center justify-center w-9 h-9 active:scale-[0.93]">
              <span className="material-symbols-outlined text-[18px]" style={{ color: "var(--ani-on-surface)" }}>chevron_right</span>
            </button>
          </div>

          {/* Search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 h-9 rounded-xl border-[1.5px] flex-1 min-w-0 text-left transition-colors hover:bg-black/5"
            style={{ borderColor: "rgba(0,0,0,0.14)", backgroundColor: "white" }}
          >
            <span className="material-symbols-outlined text-[15px] shrink-0" style={{ color: "var(--ani-on-surface-variant)" }}>search</span>
            <span className="text-[12px] truncate" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}>Buscar…</span>
          </button>

          {/* Nueva */}
          <button
            onClick={() => setFormOpen(true)}
            className="h-9 px-3 rounded-xl flex items-center gap-1 text-xs font-bold border-[1.5px] border-black text-black bg-white active:scale-[0.97] shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Nueva</span>
          </button>

        </div>

        {/* Row 2: room chips */}
        <div className="flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
          {ROOM_ORDER.map((roomId) => {
            const room = ROOMS[roomId]
            const isActive = roomId === selectedRoom
            return (
              <button
                key={roomId}
                onClick={() => setSelectedRoom(roomId)}
                className="h-9 flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 active:scale-[0.97] transition-all"
                style={{
                  backgroundColor: isActive ? room.color : "white",
                  color: isActive ? "white" : "var(--ani-on-surface)",
                  border: isActive ? `1.5px solid ${room.color}` : "1.5px solid rgba(0,0,0,0.18)",
                  boxShadow: isActive ? `0 2px 8px ${room.color}45` : "none",
                }}
              >
                <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                  {ROOM_ICONS[roomId]}
                </span>
                {room.label}
              </button>
            )
          })}
        </div>

      </section>

      {/* ── Desktop header (3 cols) ────────────────────────────── */}
      <section className="hidden md:block mb-8 shrink-0">
        <div className="grid grid-cols-3 items-center gap-6">

          {/* Col 1: Room chips */}
          <div className="flex flex-wrap gap-2.5 pt-3">
            {ROOM_ORDER.map((roomId) => {
              const room = ROOMS[roomId]
              const isActive = roomId === selectedRoom
              return (
                <button
                  key={roomId}
                  onClick={() => setSelectedRoom(roomId)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 active:scale-[0.97]"
                  style={{
                    backgroundColor: isActive ? room.color : "white",
                    color: isActive ? "white" : "var(--ani-on-surface)",
                    border: isActive ? `1.5px solid ${room.color}` : "1.5px solid rgba(0,0,0,0.18)",
                    boxShadow: isActive ? `0 2px 10px ${room.color}45` : "none",
                  }}
                >
                  <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}>
                    {ROOM_ICONS[roomId]}
                  </span>
                  {room.label}
                </button>
              )
            })}
          </div>

          {/* Col 2: Título centrado */}
          <div className="text-center">
            <h2 className="text-3xl font-bold" style={{ color: "var(--ani-primary)" }}>
              Calendario Semanal
            </h2>
          </div>

          {/* Col 3: Búsqueda + navegación + botón */}
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border-[1.5px] w-44 text-left transition-colors hover:bg-black/5"
              style={{ borderColor: "rgba(0,0,0,0.14)", backgroundColor: "white" }}
            >
              <span className="material-symbols-outlined text-[16px] shrink-0" style={{ color: "var(--ani-on-surface-variant)" }}>search</span>
              <span className="text-xs truncate" style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}>Buscar reunión…</span>
              <kbd className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0" style={{ backgroundColor: "rgba(0,0,0,0.06)", color: "var(--ani-on-surface-variant)" }}>⌘K</kbd>
            </button>
            <div
              className="flex items-center rounded-xl overflow-hidden"
              style={{ border: "1.5px solid rgba(0,0,0,0.12)", backgroundColor: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
            >
              <button onClick={() => setWeekOffset((o) => o - 1)} className="flex items-center justify-center w-9 h-9 transition-all hover:bg-black/6 active:scale-[0.93]">
                <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--ani-on-surface)" }}>chevron_left</span>
              </button>
              <div className="w-px h-5 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
              <button
                onClick={() => setWeekOffset(0)}
                className="px-4 h-9 text-xs font-black uppercase tracking-wider transition-all duration-200 active:scale-[0.96]"
                style={{
                  backgroundColor: weekOffset === 0 ? "var(--ani-on-surface)" : "transparent",
                  color: weekOffset === 0 ? "white" : "var(--ani-on-surface)",
                  letterSpacing: "0.08em",
                }}
              >
                Hoy
              </button>
              <div className="w-px h-5 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
              <button onClick={() => setWeekOffset((o) => o + 1)} className="flex items-center justify-center w-9 h-9 transition-all hover:bg-black/6 active:scale-[0.93]">
                <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--ani-on-surface)" }}>chevron_right</span>
              </button>
            </div>
            <button onClick={() => setFormOpen(true)} className="px-4 py-2 rounded-lg flex items-center gap-1.5 text-xs font-bold border-[1.5px] border-black text-black bg-white hover:bg-black hover:text-white transition-all duration-200 active:scale-[0.97]">
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Nueva Reserva</span>
            </button>
          </div>
        </div>
      </section>

      {/* Calendar grid — flex-1 para ocupar todo el espacio restante */}
      <div className="flex-1 min-h-0 overflow-x-auto mb-24">
      <div
        className="rounded-2xl border-2 overflow-hidden shadow-sm flex flex-col"
        style={{ borderColor: calendarBorderColor, backgroundColor: "#ffffff", minWidth: "680px", height: "100%", minHeight: "600px" }}
      >
        {/* Day header row */}
        <div
          className="grid border-b shrink-0"
          style={{ gridTemplateColumns: "80px repeat(7, 1fr)", borderColor: "rgba(0,0,0,0.08)" }}
        >
          <div
            className="h-14 flex items-center justify-center border-r text-sm font-bold"
            style={{ borderColor: "rgba(0,0,0,0.08)", color: "var(--ani-on-surface-variant)" }}
          >
            GMT-5
          </div>
          {weekDates.map((date, idx) => {
            const isToday = idx === todayIdx && weekOffset === 0
            return (
              <div
                key={idx}
                className="h-14 flex flex-col items-center justify-center border-r last:border-r-0"
                style={{
                  borderColor: "rgba(0,0,0,0.08)",
                  backgroundColor: isToday ? `${roomColor}12` : "transparent",
                }}
              >
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: isToday ? roomColor : "var(--ani-on-surface-variant)", opacity: isToday ? 1 : 0.55 }}
                >
                  {DAYS_SHORT[idx]}
                </span>
                <span
                  className="text-xl font-bold mt-0.5"
                  style={{ color: isToday ? roomColor : "var(--ani-on-surface)" }}
                >
                  {date.getDate()}
                </span>
              </div>
            )
          })}
        </div>

        {/* Grid body — flex-1 elimina el scroll innecesario */}
        <div className="relative flex-1 min-h-0 overflow-y-auto">
          {/* Hour grid lines */}
          <div className="absolute inset-0 pointer-events-none">
            {HOUR_SLOTS.map((_, i) => (
              <div
                key={i}
                className="absolute w-full"
                style={{
                  top: i * HOUR_HEIGHT,
                  height: HOUR_HEIGHT,
                  borderBottom: i < HOUR_SLOTS.length - 1 ? "1px solid rgba(0,0,0,0.06)" : "none",
                }}
              />
            ))}
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0"
                style={{
                  left: `calc(80px + ${i} * ((100% - 80px) / 7))`,
                  borderRight: "1px solid rgba(0,0,0,0.06)",
                }}
              />
            ))}
          </div>

          {/* Time labels */}
          <div
            className="absolute left-0 top-0 w-20 h-full border-r z-10"
            style={{ borderColor: "rgba(0,0,0,0.08)", backgroundColor: "rgba(255,255,255,0.95)", backdropFilter: "blur(4px)" }}
          >
            {HOUR_SLOTS.map((label, i) => (
              <div
                key={i}
                className="absolute w-full flex items-start justify-center pt-2 text-[10px] font-semibold"
                style={{ top: i * HOUR_HEIGHT, height: HOUR_HEIGHT, color: "var(--ani-on-surface-variant)", fontSize: "11px" }}
              >
                {label}
              </div>
            ))}
          </div>

          {/* Events area — drag para seleccionar rango de horas */}
          <div
            className="absolute top-0 bottom-0"
            style={{ left: 80, right: 0, cursor: drag ? "ns-resize" : "cell" }}
            onMouseDown={(e) => {
              if ((e.target as HTMLElement).closest("[data-event]")) return
              const rect = e.currentTarget.getBoundingClientRect()
              const y = e.clientY - rect.top
              const x = e.clientX - rect.left
              const rawHour = GRID_START_HOUR + y / HOUR_HEIGHT
              const snapped = snapHour(rawHour)
              const col = Math.floor(x / (rect.width / 7))
              setDrag({ startHour: snapped, endHour: snapped + 0.5, dayCol: col })
              e.preventDefault()
            }}
            onMouseMove={(e) => {
              if (!drag) return
              const rect = e.currentTarget.getBoundingClientRect()
              const y = e.clientY - rect.top
              const rawHour = GRID_START_HOUR + y / HOUR_HEIGHT
              const snapped = Math.max(drag.startHour + 0.5, snapHour(rawHour))
              setDrag((d) => d ? { ...d, endHour: snapped } : null)
            }}
            onMouseUp={() => {
              if (!drag) return
              const { startHour, endHour, dayCol } = drag
              setClickedTimes({ start: fmtInputTime(startHour), end: fmtInputTime(endHour) })
              setClickedDate(weekDates[dayCol] ?? new Date())
              setDrag(null)
              setFormOpen(true)
            }}
            onMouseLeave={() => setDrag(null)}
          >
            {/* Drag selection overlay */}
            {drag && (() => {
              const top = (Math.min(drag.startHour, drag.endHour) - GRID_START_HOUR) * HOUR_HEIGHT
              const bottom = (Math.max(drag.startHour, drag.endHour) - GRID_START_HOUR) * HOUR_HEIGHT
              const durH = drag.endHour - drag.startHour
              const hours = Math.floor(durH)
              const mins = Math.round((durH % 1) * 60)
              const label = hours > 0 && mins > 0
                ? `${hours}h ${mins}min`
                : hours > 0 ? `${hours}h` : `${mins}min`
              return (
                <div
                  className="absolute pointer-events-none rounded-xl z-20 flex flex-col justify-end pb-1.5 px-2"
                  style={{
                    left: `calc(${drag.dayCol} * (100% / 7) + 4px)`,
                    width: "calc(100% / 7 - 8px)",
                    top,
                    height: bottom - top,
                    backgroundColor: `${roomColor}22`,
                    border: `2px dashed ${roomColor}`,
                  }}
                >
                  <span className="text-[11px] font-bold" style={{ color: roomColor }}>
                    {fmtInputTime(drag.startHour)} → {fmtInputTime(drag.endHour)}
                  </span>
                  <span className="text-[10px] font-semibold" style={{ color: `${roomColor}99` }}>
                    {label}
                  </span>
                </div>
              )
            })()}

            {/* Today column highlight */}
            {weekOffset === 0 && (
              <div
                className="absolute top-0 bottom-0 pointer-events-none"
                style={{
                  left: `calc(${todayIdx} * (100% / 7))`,
                  width: "calc(100% / 7)",
                  backgroundColor: `${roomColor}07`,
                }}
              />
            )}

            {/* Events */}
            {filteredEvents.map((ev) => {
              const top = (ev.startHour - GRID_START_HOUR) * HOUR_HEIGHT
              const height = (ev.endHour - ev.startHour) * HOUR_HEIGHT - 4
              const isTall = height > 110
              const isMedium = height > 64
              const evColor = MEETING_TYPE_COLOR[ev.meetingType] ?? roomColor

              return (
                <div
                  key={ev.id}
                  data-event="true"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation()
                    const res = weekReservations.find((r) => r.id === ev.id)
                    if (res) setPreviewReservation(res)
                  }}
                  className="absolute rounded-xl cursor-pointer overflow-hidden transition-all duration-150 hover:shadow-lg hover:-translate-y-px"
                  style={{
                    left: `calc(${ev.dayOfWeek} * (100% / 7) + 4px)`,
                    width: "calc(100% / 7 - 8px)",
                    top,
                    height,
                    backgroundColor: `${evColor}14`,
                    border: `1.5px solid ${evColor}45`,
                  }}
                >
                  {/* Colored header strip */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[3px]"
                    style={{ backgroundColor: evColor }}
                  />

                  <div className="p-2.5 pt-3 h-full flex flex-col">
                    {/* Icon + time row */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <div
                        className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${evColor}25` }}
                      >
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ color: evColor, fontVariationSettings: "'FILL' 1" }}
                        >
                          {ev.icon}
                        </span>
                      </div>
                      <span className="text-xs font-bold truncate" style={{ color: evColor }}>
                        {fmtEventTime(ev.startHour)} — {fmtEventTime(ev.endHour)}
                      </span>
                    </div>

                    {/* Title */}
                    <h4
                      className="text-sm font-bold leading-snug"
                      style={{
                        color: "var(--ani-on-surface)",
                        display: "-webkit-box",
                        WebkitLineClamp: isTall ? 3 : 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {ev.title}
                    </h4>

                    {/* Responsible — solo si hay espacio */}
                    {isMedium && (
                      <div className="flex items-center gap-1.5 mt-auto pt-2">
                        <span
                          className="material-symbols-outlined text-[13px] shrink-0"
                          style={{ color: "var(--ani-on-surface-variant)" }}
                        >
                          person
                        </span>
                        <span
                          className="text-xs font-semibold truncate"
                          style={{ color: "var(--ani-on-surface-variant)" }}
                        >
                          {ev.responsible}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Loading */}
            {isLoadingWeek && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
                <span
                  className="w-8 h-8 border-4 rounded-full animate-spin"
                  style={{
                    borderColor: `${roomColor}30`,
                    borderTopColor: roomColor,
                  }}
                />
              </div>
            )}

          </div>
        </div>
      </div>
      </div>{/* /overflow-x-auto */}

      {/* Preview popup */}
      {previewReservation && (() => {
        const rc = ROOMS[previewReservation.room].color
        const icon = MEETING_TYPE_ICONS[previewReservation.meetingType] ?? "event_note"
        const startH = previewReservation.start.getHours() + previewReservation.start.getMinutes() / 60
        const endH   = previewReservation.end.getHours()   + previewReservation.end.getMinutes()   / 60

        const handleEdit = () => {
          setEditingReservation(previewReservation)
          setClickedDate(previewReservation.start)
          setPreviewReservation(null)
          setFormOpen(true)
        }

        const handleDelete = () => {
          setPreviewReservation(null)
          setDeleteTarget(previewReservation)
        }

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backgroundColor: "rgba(0,0,0,0.4)", backdropFilter: "blur(6px)" }}
            onClick={() => setPreviewReservation(null)}
          >
            <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>

              {/* Badge flotante */}
              <div
                className="absolute -top-6 left-6 z-10 w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl"
                style={{ backgroundColor: rc }}
              >
                <span
                  className="material-symbols-outlined text-[28px] text-white"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {icon}
                </span>
              </div>

              {/* Card */}
              <div className="rounded-2xl overflow-hidden shadow-2xl bg-white">

                <div className="px-6 pt-12 pb-5" style={{ backgroundColor: `${rc}0d` }}>
                  <h3 className="text-2xl font-bold leading-snug" style={{ color: "var(--ani-on-surface)" }}>
                    {previewReservation.title}
                  </h3>
                </div>

                <div className="px-6 py-5 flex flex-col gap-4">
                  <InfoRow icon="person" color={rc} label="Responsable" value={previewReservation.responsible} />
                  <InfoRow icon="corporate_fare" color={rc} label="Dependencia" value={previewReservation.vicepresidency} />
                  <InfoRow
                    icon="schedule"
                    color={rc}
                    label="Horario"
                    value={`${fmtEventTime(startH)} — ${fmtEventTime(endH)}`}
                  />
                </div>

                <div className="px-6 pb-6 flex gap-2">
                  <button
                    onClick={handleEdit}
                    className="flex-1 py-3 rounded-xl text-sm font-bold border-[1.5px] border-black text-black bg-white hover:bg-black hover:text-white transition-all duration-200 active:scale-[0.97]"
                  >
                    Editar
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 py-3 rounded-xl text-sm font-bold border-[1.5px] transition-all duration-200 active:scale-[0.97]"
                    style={{ borderColor: "var(--ani-error)", color: "var(--ani-error)", backgroundColor: "transparent" }}
                    onMouseEnter={(e) => { const el = e.currentTarget; el.style.backgroundColor = "var(--ani-error)"; el.style.color = "white" }}
                    onMouseLeave={(e) => { const el = e.currentTarget; el.style.backgroundColor = "transparent"; el.style.color = "var(--ani-error)" }}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Confirmación eliminar */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-6"
          style={{ backgroundColor: "rgba(0,0,0,0.45)", backdropFilter: "blur(6px)" }}
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 pb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: "#fef2f2" }}>
                <span className="material-symbols-outlined text-[26px]" style={{ color: "#ef4444" }}>delete</span>
              </div>
              <h3 className="text-lg font-bold mb-1" style={{ color: "var(--ani-on-surface)" }}>
                ¿Eliminar reunión?
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ani-on-surface-variant)" }}>
                &ldquo;{deleteTarget.title}&rdquo; será eliminada permanentemente y no se puede deshacer.
              </p>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold border-[1.5px] transition-all hover:bg-black/5 active:scale-95"
                style={{ borderColor: "var(--ani-outline-variant)", color: "var(--ani-on-surface)" }}
              >
                Cancelar
              </button>
              <button
                disabled={deleteMutation.isPending}
                onClick={async () => {
                  const id = deleteTarget.id
                  setDeleteTarget(null)
                  try { await deleteMutation.mutateAsync(id) } catch { /* hook maneja el toast */ }
                }}
                className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ backgroundColor: "#ef4444" }}
              >
                {deleteMutation.isPending ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(offset, room) => {
          setWeekOffset(offset)
          setSelectedRoom(room)
        }}
      />

      {/* Modal crear / editar */}
      <ReservationFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingReservation(undefined)
        }}
        targetDate={clickedDate}
        defaultStartTime={editingReservation ? undefined : clickedTimes.start}
        defaultEndTime={editingReservation ? undefined : clickedTimes.end}
        lockedRoom={editingReservation ? undefined : selectedRoom}
        editingReservation={editingReservation}
      />
    </div>
  )
}

function InfoRow({ icon, color, label, value }: { icon: string; color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}15` }}>
        <span className="material-symbols-outlined text-[22px]" style={{ color }}>{icon}</span>
      </div>
      <div>
        <p className="text-xs uppercase tracking-widest font-bold mb-0.5" style={{ color: "var(--ani-on-surface-variant)" }}>{label}</p>
        <p className="text-base font-semibold" style={{ color: "var(--ani-on-surface)" }}>{value}</p>
      </div>
    </div>
  )
}
