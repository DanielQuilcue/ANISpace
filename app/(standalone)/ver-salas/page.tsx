"use client"

import { useState } from "react"
import { ROOMS } from "@/lib/constants/rooms"
import type { RoomId, IReservation } from "@/lib/types"
import { useReservationsByDate } from "@/hooks/useReservations"

const MEETING_TYPE_ICONS: Record<string, string> = {
  audiencia:          "gavel",
  capacitacion:       "school",
  charla:             "record_voice_over",
  "reunion-sencilla": "groups",
  "mesa-tecnica":     "engineering",
  socializacion:      "celebration",
  otros:              "event_note",
}

function getTargetDate(offset: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(0, 0, 0, 0)
  return d
}

function fmtTime(date: Date) {
  return date.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit", hour12: true })
}

function fmtDateLong(date: Date) {
  return date.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })
    .replace(/^\w/, (c) => c.toUpperCase())
}

function fmtDateShort(date: Date) {
  return date.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })
    .replace(/^\w/, (c) => c.toUpperCase())
}

function getDayLabel(offset: number) {
  if (offset === 0) return "Hoy"
  if (offset === -1) return "Ayer"
  if (offset === 1) return "Mañana"
  return fmtDateShort(getTargetDate(offset))
}

export default function VerSalasPage() {
  const [dayOffset, setDayOffset]     = useState(0)
  const [activeFilter, setActiveFilter] = useState<RoomId | "todos">("todos")

  const targetDate = getTargetDate(dayOffset)
  const { data: reservations = [], isLoading } = useReservationsByDate(targetDate)

  const filtered = activeFilter === "todos"
    ? reservations
    : reservations.filter((r) => r.room === activeFilter)

  const totalByRoom = (id: RoomId) => reservations.filter((r) => r.room === id).length

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto">

      {/* ── Sticky header ─────────────────────────────────────── */}
      <header
        className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3"
        style={{
          background: "rgba(244,246,249,0.88)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(0,0,0,0.07)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.ani.gov.co/sites/default/files/styles/large/public/lg-ani.png?itok=WfxR1kOF"
          alt="ANI"
          className="h-8 w-auto object-contain shrink-0"
        />
        <div className="w-px h-5 shrink-0" style={{ backgroundColor: "rgba(0,0,0,0.12)" }} />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black tracking-tight leading-none" style={{ color: "var(--ani-primary)" }}>
            ANISpace
          </p>
          <p className="text-[10px] mt-0.5 truncate" style={{ color: "var(--ani-on-surface-variant)" }}>
            Agenda de salas
          </p>
        </div>

        {/* Refresh indicator */}
        {isLoading && (
          <span
            className="w-4 h-4 border-2 rounded-full animate-spin shrink-0"
            style={{ borderColor: "rgba(0,112,192,0.2)", borderTopColor: "var(--ani-primary)" }}
          />
        )}
      </header>

      {/* ── Date nav ──────────────────────────────────────────── */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setDayOffset((o) => o - 1)}
            className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white active:scale-95 shrink-0"
            style={{ border: "1.5px solid rgba(0,0,0,0.12)", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}
          >
            <span className="material-symbols-outlined text-[26px]" style={{ color: "var(--ani-on-surface)" }}>chevron_left</span>
          </button>

          <div className="text-center flex-1">
            <h1 className="text-4xl font-black tracking-tight leading-none" style={{ color: "var(--ani-primary)" }}>
              {getDayLabel(dayOffset)}
            </h1>
            <p className="text-sm mt-2" style={{ color: "var(--ani-on-surface-variant)" }}>
              {fmtDateLong(targetDate)}
            </p>
          </div>

          <button
            onClick={() => setDayOffset((o) => o + 1)}
            className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white active:scale-95 shrink-0"
            style={{ border: "1.5px solid rgba(0,0,0,0.12)", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}
          >
            <span className="material-symbols-outlined text-[26px]" style={{ color: "var(--ani-on-surface)" }}>chevron_right</span>
          </button>
        </div>

        {/* Volver a hoy */}
        {dayOffset !== 0 && (
          <button
            onClick={() => setDayOffset(0)}
            className="mt-2 mx-auto flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ color: "var(--ani-primary)", backgroundColor: "rgba(0,112,192,0.08)" }}
          >
            <span className="material-symbols-outlined text-[13px]">today</span>
            Volver a hoy
          </button>
        )}
      </div>

      {/* ── Room filter chips ──────────────────────────────────── */}
      <div
        className="flex gap-2 px-4 pb-3 overflow-x-auto shrink-0"
        style={{ scrollbarWidth: "none" }}
      >
        {/* Todos */}
        <button
          onClick={() => setActiveFilter("todos")}
          className="h-8 px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all active:scale-95 flex items-center gap-1.5"
          style={{
            backgroundColor: activeFilter === "todos" ? "var(--ani-on-surface)" : "white",
            color:           activeFilter === "todos" ? "white" : "var(--ani-on-surface)",
            border:          activeFilter === "todos" ? "1.5px solid var(--ani-on-surface)" : "1.5px solid rgba(0,0,0,0.16)",
          }}
        >
          Todas
          <span
            className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
            style={{
              backgroundColor: activeFilter === "todos" ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.07)",
              color: activeFilter === "todos" ? "white" : "var(--ani-on-surface-variant)",
            }}
          >
            {reservations.length}
          </span>
        </button>

        {(Object.keys(ROOMS) as RoomId[]).map((id) => {
          const room = ROOMS[id]
          const count = totalByRoom(id)
          const isActive = activeFilter === id
          return (
            <button
              key={id}
              onClick={() => setActiveFilter(id)}
              className="h-8 px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all active:scale-95 flex items-center gap-1.5"
              style={{
                backgroundColor: isActive ? room.color : "white",
                color:           isActive ? "white" : "var(--ani-on-surface)",
                border:          isActive ? `1.5px solid ${room.color}` : "1.5px solid rgba(0,0,0,0.16)",
                boxShadow:       isActive ? `0 2px 8px ${room.color}45` : "none",
              }}
            >
              {room.label}
              {isActive && (
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.28)" }}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* ── Content ───────────────────────────────────────────── */}
      <div className="flex-1 px-4 pb-10">

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 py-20">
            <span className="w-8 h-8 border-[3px] rounded-full animate-spin" style={{ borderColor: "rgba(0,112,192,0.15)", borderTopColor: "var(--ani-primary)" }} />
            <p className="text-xs" style={{ color: "var(--ani-on-surface-variant)" }}>Cargando agenda…</p>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyCard activeFilter={activeFilter} />
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((r) => <ReservationCard key={r.id} res={r} />)}
          </div>
        )}

      </div>

      {/* ── Footer ────────────────────────────────────────────── */}
      <div
        className="text-center px-4 py-4"
        style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}
      >
        <p className="text-[10px]" style={{ color: "rgba(0,0,0,0.28)" }}>
          Agencia Nacional de Infraestructura · ANISpace
        </p>
      </div>

    </div>
  )
}

function ReservationCard({ res }: { res: IReservation }) {
  const color = ROOMS[res.room]?.color ?? "#888"
  const icon  = MEETING_TYPE_ICONS[res.meetingType] ?? "event_note"

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden"
      style={{
        border: "1px solid rgba(0,0,0,0.07)",
        borderLeft: `4px solid ${color}`,
        boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
      }}
    >
      {/* Room badge + time */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <span
          className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg"
          style={{ backgroundColor: `${color}15`, color }}
        >
          {ROOMS[res.room]?.label ?? res.room}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[13px]" style={{ color }}>schedule</span>
          <span className="text-xs font-bold" style={{ color: "var(--ani-on-surface)" }}>
            {fmtTime(res.start)} – {fmtTime(res.end)}
          </span>
        </div>
      </div>

      <div className="px-4 pb-4">
        {/* Title */}
        <h3 className="font-bold text-base leading-snug mb-2" style={{ color: "var(--ani-on-surface)" }}>
          {res.title}
        </h3>

        {/* Responsible + VP */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}12` }}>
              <span className="material-symbols-outlined text-[13px]" style={{ color }}>person</span>
            </div>
            <span className="text-xs font-semibold" style={{ color: "var(--ani-on-surface)" }}>{res.responsible}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${color}12` }}>
              <span className="material-symbols-outlined text-[13px]" style={{ color }}>corporate_fare</span>
            </div>
            <span className="text-xs" style={{ color: "var(--ani-on-surface-variant)" }}>{res.vicepresidency}</span>
          </div>
        </div>

        {/* Meeting type icon */}
        <div className="flex items-center gap-1.5 mt-3 pt-3" style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}>
          <span className="material-symbols-outlined text-[15px]" style={{ color, fontVariationSettings: "'FILL' 1" }}>{icon}</span>
          <span className="text-[11px] capitalize" style={{ color: "var(--ani-on-surface-variant)" }}>
            {res.meetingType.replace("-", " ")}
          </span>
          {res.isDoubleMeeting && (
            <span className="ml-auto text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md" style={{ backgroundColor: `${color}15`, color }}>
              Doble
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

function EmptyCard({ activeFilter }: { activeFilter: RoomId | "todos" }) {
  const isFiltered = activeFilter !== "todos"
  const room = isFiltered ? ROOMS[activeFilter as RoomId] : null

  return (
    <div
      className="flex flex-col items-center text-center gap-4 py-14 px-6 rounded-2xl"
      style={{ backgroundColor: "white", border: "1px solid rgba(0,0,0,0.07)" }}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: isFiltered ? `${room!.color}12` : "rgba(0,0,0,0.05)" }}
      >
        <span
          className="material-symbols-outlined text-[28px]"
          style={{ color: isFiltered ? room!.color : "var(--ani-on-surface-variant)", opacity: 0.6 }}
        >
          {isFiltered ? "meeting_room" : "calendar_today"}
        </span>
      </div>
      <div>
        <p className="font-black text-lg" style={{ color: "var(--ani-on-surface)" }}>
          {isFiltered ? `${room!.label} libre` : "Sin reservas"}
        </p>
        <p className="text-sm mt-1" style={{ color: "var(--ani-on-surface-variant)" }}>
          {isFiltered
            ? `No hay reuniones en ${room!.label} este día.`
            : "No hay reuniones programadas para este día."}
        </p>
      </div>
    </div>
  )
}
