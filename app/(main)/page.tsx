"use client"

import { useState } from "react"
import { ROOMS } from "@/lib/constants/rooms"
import type { RoomId, IReservation } from "@/lib/types"
import ReservationFormModal from "@/components/calendar/ReservationFormModal"
import { useReservationsByDate } from "@/hooks/useReservations"

const MEETING_TYPE_ICONS: Record<string, string> = {
  audiencia:         "gavel",
  capacitacion:      "school",
  charla:            "record_voice_over",
  "reunion-sencilla":"groups",
  "mesa-tecnica":    "engineering",
  socializacion:     "celebration",
  otros:             "event_note",
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

function getTargetDate(offset: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(0, 0, 0, 0)
  return d
}

function getDayTitle(offset: number): string {
  if (offset === 0) return "Agenda de Hoy"
  if (offset === -1) return "Ayer"
  if (offset === 1) return "Mañana"
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const label = d.toLocaleDateString("es-ES", { weekday: "long" })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function getDaySubtitle(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  if (offset === 0) {
    const label = d.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    return label.charAt(0).toUpperCase() + label.slice(1)
  }
  const label = d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function ReservationCard({ res }: { res: IReservation }) {
  const color = ROOMS[res.room]?.color ?? "#888"
  const icon = MEETING_TYPE_ICONS[res.meetingType] ?? "event_note"

  return (
    <div
      className="relative bg-white rounded-2xl cursor-pointer"
      style={{
        border: "1px solid var(--ani-outline-variant)",
        borderLeft: `5px solid ${color}`,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.22s ease, transform 0.22s ease",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = `0 14px 36px rgba(0,0,0,0.11), 0 0 0 1px ${color}35`
        el.style.transform = "translateY(-3px)"
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement
        el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"
        el.style.transform = "translateY(0)"
      }}
    >
      <span
        className="absolute right-5 -top-[14px] px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider text-white"
        style={{ backgroundColor: color, boxShadow: `0 4px 12px ${color}55` }}
      >
        {ROOMS[res.room]?.label ?? res.room}
      </span>

      <div className="p-6 pt-7">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}12` }}
          >
            <span className="material-symbols-outlined text-[22px]" style={{ color }}>
              {icon}
            </span>
          </div>
          <p className="text-sm font-bold leading-tight" style={{ color }}>
            {res.responsible}
          </p>
        </div>

        <h3
          className="font-bold text-lg leading-snug mb-3"
          style={{
            color: "var(--ani-on-surface)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {res.title}
        </h3>

        <div
          className="flex items-center gap-2 mb-5"
          style={{ color: "var(--ani-on-surface-variant)" }}
        >
          <span className="material-symbols-outlined text-[17px] shrink-0">corporate_fare</span>
          <span
            className="text-sm"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 1,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {res.vicepresidency}
          </span>
        </div>

        <div
          className="flex items-center gap-3 pt-4"
          style={{ borderTop: "1px solid var(--ani-outline-variant)" }}
        >
          <span className="material-symbols-outlined text-[17px]" style={{ color }}>schedule</span>
          <span className="text-sm font-bold" style={{ color: "var(--ani-on-surface)" }}>
            {formatTime(res.start)}
          </span>
          <span className="text-sm font-semibold" style={{ color: "var(--ani-outline-variant)" }}>-</span>
          <span className="text-sm font-bold" style={{ color: "var(--ani-on-surface)" }}>
            {formatTime(res.end)}
          </span>
          {res.isDoubleMeeting && (
            <span
              className="ml-auto text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md"
              style={{ backgroundColor: `${color}18`, color }}
            >
              Doble
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function VerReservasPage() {
  const [formOpen, setFormOpen] = useState(false)
  const [activeFilter, setActiveFilter] = useState<RoomId | "todos">("todos")
  const [dayOffset, setDayOffset] = useState(0)

  const targetDate = getTargetDate(dayOffset)
  const { data: reservations = [], isLoading, isError } = useReservationsByDate(targetDate)

  const filtered = activeFilter === "todos"
    ? reservations
    : reservations.filter((r) => r.room === activeFilter)

  const totalCount = reservations.length
  const countByRoom = (roomId: RoomId) => reservations.filter((r) => r.room === roomId).length

  return (
    <div className="px-4 md:px-8 py-4 md:py-8 pb-36" style={{ backgroundColor: "var(--ani-background)" }}>

      {/* Header */}
      <section className="mb-6 md:mb-10">
        <div className="flex flex-col gap-4 md:grid md:grid-cols-3 md:items-center md:gap-6">

          {/* Título — primero en mobile (order-1), centro en desktop (order-2) */}
          <div className="order-1 md:order-2 text-center">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight" style={{ color: "var(--ani-primary)" }}>
              {getDayTitle(dayOffset)}
            </h2>
            <p className="text-sm md:text-base mt-1.5 md:mt-2 font-medium" style={{ color: "var(--ani-on-surface-variant)" }}>
              {getDaySubtitle(dayOffset)}
            </p>
          </div>

          {/* Filter chips — scroll horizontal en mobile (order-2), col 1 en desktop (order-1) */}
          <div
            className="order-2 md:order-1 flex gap-2 md:gap-2.5 overflow-x-auto pb-1 md:flex-wrap md:pt-3 shrink-0"
            style={{ scrollbarWidth: "none" }}
          >
            <div className="relative group/chip">
              <button
                onClick={() => setActiveFilter("todos")}
                className="h-9 md:h-auto px-4 md:px-6 md:py-3 rounded-xl text-sm md:text-base font-bold flex items-center gap-2 md:gap-2.5 whitespace-nowrap transition-all active:scale-[0.97]"
                style={{
                  backgroundColor: activeFilter === "todos" ? "var(--ani-primary)" : "white",
                  color: activeFilter === "todos" ? "white" : "var(--ani-on-surface)",
                  border: activeFilter === "todos" ? "1.5px solid var(--ani-primary)" : "1.5px solid rgba(0,0,0,0.18)",
                  boxShadow: activeFilter === "todos" ? "0 2px 8px rgba(0,0,0,0.2)" : "none",
                }}
              >
                Todos
                <span
                  className="px-2 py-0.5 rounded-lg text-[10px] font-black"
                  style={{
                    backgroundColor: activeFilter === "todos" ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.07)",
                    color: activeFilter === "todos" ? "white" : "var(--ani-on-surface-variant)",
                  }}
                >
                  {totalCount}
                </span>
              </button>
            </div>

            {(Object.keys(ROOMS) as RoomId[]).map((roomId) => {
              const count = countByRoom(roomId)
              const color = ROOMS[roomId].color
              const isActive = activeFilter === roomId
              return (
                <div key={roomId} className="relative group/chip">
                  {!isActive && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover/chip:opacity-100 transition-opacity duration-150 pointer-events-none z-10">
                      <span
                        className="flex items-center justify-center min-w-[28px] h-7 px-2.5 rounded-lg text-xs font-black text-white shadow-md"
                        style={{ backgroundColor: color }}
                      >
                        {count}
                      </span>
                      <div
                        className="w-0 h-0 mx-auto mt-1"
                        style={{
                          borderLeft: "5px solid transparent",
                          borderRight: "5px solid transparent",
                          borderTop: `5px solid ${color}`,
                        }}
                      />
                    </div>
                  )}
                  <button
                    onClick={() => setActiveFilter(roomId)}
                    className="h-9 md:h-auto px-4 md:px-6 md:py-3 rounded-xl text-sm md:text-base font-bold transition-all flex items-center gap-2 md:gap-2.5 whitespace-nowrap active:scale-[0.97]"
                    style={{
                      backgroundColor: isActive ? color : "white",
                      color: isActive ? "white" : "var(--ani-on-surface)",
                      border: isActive ? `1.5px solid ${color}` : "1.5px solid rgba(0,0,0,0.18)",
                      boxShadow: isActive ? `0 2px 10px ${color}45` : "none",
                    }}
                  >
                    {ROOMS[roomId].label}
                    {isActive && (
                      <span
                        className="px-1.5 py-0.5 rounded-lg text-[10px] font-black"
                        style={{ backgroundColor: "rgba(255,255,255,0.28)", color: "white" }}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Col 3: Navegación + Nueva Reserva */}
          <div className="order-3 flex items-center justify-between md:justify-end gap-3">
            <div
              className="flex items-center rounded-xl overflow-hidden"
              style={{
                border: "1.5px solid rgba(0,0,0,0.12)",
                backgroundColor: "white",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <button
                onClick={() => setDayOffset((o) => o - 1)}
                className="flex items-center justify-center w-9 h-9 transition-all hover:bg-black/6 active:scale-[0.93]"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--ani-on-surface)" }}>
                  chevron_left
                </span>
              </button>
              <div className="w-px h-5 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
              <button
                onClick={() => setDayOffset(0)}
                className="px-4 h-9 text-xs font-black uppercase tracking-wider transition-all duration-200 active:scale-[0.96]"
                style={{
                  backgroundColor: dayOffset === 0 ? "var(--ani-on-surface)" : "transparent",
                  color: dayOffset === 0 ? "white" : "var(--ani-on-surface)",
                  letterSpacing: "0.08em",
                }}
              >
                Hoy
              </button>
              <div className="w-px h-5 self-center" style={{ backgroundColor: "rgba(0,0,0,0.10)" }} />
              <button
                onClick={() => setDayOffset((o) => o + 1)}
                className="flex items-center justify-center w-9 h-9 transition-all hover:bg-black/6 active:scale-[0.93]"
              >
                <span className="material-symbols-outlined text-[20px]" style={{ color: "var(--ani-on-surface)" }}>
                  chevron_right
                </span>
              </button>
            </div>

            <button
              onClick={() => setFormOpen(true)}
              className="h-9 md:h-auto px-4 md:px-6 md:py-[10px] rounded-xl flex items-center gap-2 text-sm font-bold border-[1.5px] border-black text-black bg-white hover:bg-black hover:text-white transition-all duration-200 active:scale-[0.97] shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span className="hidden sm:block">Nueva Reserva</span>
              <span className="sm:hidden">Nueva</span>
            </button>
          </div>

        </div>
      </section>

      {/* Grid de reservas */}
      <section
        className="grid gap-5 pt-6"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))" }}
      >
        {isLoading ? (
          <div className="col-span-full py-16 flex flex-col items-center gap-3">
            <span
              className="w-10 h-10 border-4 rounded-full animate-spin"
              style={{
                borderColor: "var(--ani-outline-variant)",
                borderTopColor: "var(--ani-primary)",
              }}
            />
            <p className="text-sm" style={{ color: "var(--ani-on-surface-variant)" }}>
              Cargando reservas…
            </p>
          </div>
        ) : isError ? (
          <div
            className="col-span-full py-16 rounded-2xl border border-dashed flex flex-col items-center gap-3"
            style={{ borderColor: "#fecaca" }}
          >
            <span className="material-symbols-outlined text-[48px]" style={{ color: "#ef4444" }}>
              cloud_off
            </span>
            <p className="text-sm font-semibold" style={{ color: "#ef4444" }}>
              No se pudo conectar a Firebase. Verifica tu conexión.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            activeFilter={activeFilter}
            onNewReservation={() => setFormOpen(true)}
          />
        ) : (
          filtered.map((res) => <ReservationCard key={res.id} res={res} />)
        )}
      </section>

      <ReservationFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        targetDate={targetDate}
      />
    </div>
  )
}

function EmptyState({
  activeFilter,
  onNewReservation,
}: {
  activeFilter: RoomId | "todos"
  onNewReservation: () => void
}) {
  const isFiltered = activeFilter !== "todos"
  const filteredRoom = isFiltered ? ROOMS[activeFilter as RoomId] : null

  return (
    <div className="col-span-full">
      <div
        className="rounded-3xl overflow-hidden"
        style={{ border: "1px solid var(--ani-outline-variant)", backgroundColor: "white" }}
      >
        {/* Top strip con gradiente sutil */}
        <div
          className="h-1.5 w-full"
          style={{
            background: isFiltered
              ? `linear-gradient(90deg, ${filteredRoom!.color}88, ${filteredRoom!.color}22)`
              : "linear-gradient(90deg, #7f7f7f44, #0070c044, #ff660044, #00b05044)",
          }}
        />

        <div className="px-4 py-8 md:px-12 md:py-14 flex flex-col items-center text-center gap-6 md:gap-8">

          {/* Ícono central con anillos */}
          <div className="relative flex items-center justify-center">
            <div
              className="absolute w-28 h-28 rounded-full"
              style={{ backgroundColor: "rgba(0,0,0,0.03)" }}
            />
            <div
              className="absolute w-20 h-20 rounded-full"
              style={{ backgroundColor: "rgba(0,0,0,0.04)" }}
            />
            <div
              className="relative w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: "rgba(0,0,0,0.06)" }}
            >
              <span
                className="material-symbols-outlined text-[32px]"
                style={{ color: "var(--ani-on-surface-variant)", opacity: 0.5 }}
              >
                {isFiltered ? "meeting_room" : "calendar_today"}
              </span>
            </div>
          </div>

          {/* Texto */}
          <div className="space-y-2">
            <h3
              className="text-2xl font-black tracking-tight"
              style={{ color: "var(--ani-on-surface)" }}
            >
              {isFiltered
                ? `${filteredRoom!.label} libre todo el día`
                : "Día sin reservas"}
            </h3>
            <p className="text-base max-w-sm mx-auto leading-relaxed" style={{ color: "var(--ani-on-surface-variant)" }}>
              {isFiltered
                ? `No hay reuniones programadas en ${filteredRoom!.label} para este día.`
                : "No hay reuniones programadas. Todas las salas están disponibles."}
            </p>
          </div>

          {/* Cards de salas (solo cuando filter = todos) */}
          {!isFiltered && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-xl">
              {(Object.entries(ROOMS) as [RoomId, typeof ROOMS[RoomId]][]).map(([id, room]) => (
                <div
                  key={id}
                  className="flex flex-col items-center gap-2 px-3 py-4 rounded-2xl"
                  style={{ backgroundColor: `${room.color}08`, border: `1px solid ${room.color}28` }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${room.color}18` }}
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      style={{ color: room.color }}
                    >
                      {room.icon}
                    </span>
                  </div>
                  <span className="text-xs font-bold leading-tight text-center" style={{ color: room.color }}>
                    {room.label}
                  </span>
                  <span
                    className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${room.color}15`, color: room.color }}
                  >
                    Libre
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* CTA */}
          <button
            onClick={onNewReservation}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 hover:opacity-90 active:scale-[0.97] shadow-sm"
            style={{ backgroundColor: "var(--ani-on-surface)", color: "white" }}
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Nueva Reserva
          </button>

        </div>
      </div>
    </div>
  )
}
