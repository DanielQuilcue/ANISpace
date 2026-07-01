"use client"

import { useState } from "react"
import { useReservationsByMonth } from "@/hooks/useReservations"
import { ROOMS } from "@/lib/constants/rooms"
import type { IReservation, RoomId } from "@/lib/types"

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
]

const CURRENT_YEAR  = new Date().getFullYear()
const CURRENT_MONTH = new Date().getMonth()

const AVAILABLE_MONTHS = MONTHS
  .map((label, idx) => ({ label, idx }))
  .filter(({ idx }) => idx >= CURRENT_MONTH)

function fmtTime(date: Date): string {
  return date.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

function fmtDate(date: Date): string {
  return date.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function roomLabel(room: RoomId): string {
  return ROOMS[room]?.label ?? room
}

function roomColor(room: RoomId): string {
  return ROOMS[room]?.color ?? "#888"
}

async function downloadXLSX(reservations: IReservation[], month: number) {
  const { utils, writeFile } = await import("xlsx")

  const rows = reservations.map((r, i) => ({
    "N°":                 i + 1,
    "FECHA":              fmtDate(r.start),
    "PERSONA ENCARGADA":  r.responsible,
    "VICEPRESIDENCIA":    r.vicepresidency,
    "SALA":               roomLabel(r.room),
    "ACTIVIDAD":          r.title,
    "HORA DE INICIO":     fmtTime(r.start),
    "HORA DE FIN":        fmtTime(r.end),
  }))

  const ws = utils.json_to_sheet(rows)

  // Column widths
  ws["!cols"] = [
    { wch: 5 },   // N°
    { wch: 14 },  // FECHA
    { wch: 28 },  // PERSONA ENCARGADA
    { wch: 32 },  // VICEPRESIDENCIA
    { wch: 14 },  // SALA
    { wch: 40 },  // ACTIVIDAD
    { wch: 16 },  // HORA DE INICIO
    { wch: 14 },  // HORA DE FIN
  ]

  const wb = utils.book_new()
  utils.book_append_sheet(wb, ws, "Reservas")

  const fileName = `ANISpace_${MONTHS[month]}_${CURRENT_YEAR}.xlsx`
  writeFile(wb, fileName)
}

export default function ReportesPage() {
  const [selectedMonth, setSelectedMonth] = useState(CURRENT_MONTH)
  const [downloadState, setDownloadState] = useState<"idle" | "loading" | "done">("idle")
  const [btnHovered, setBtnHovered]       = useState(false)

  const { data: reservations = [], isLoading } = useReservationsByMonth(CURRENT_YEAR, selectedMonth)

  async function handleDownload() {
    if (!reservations.length) return
    setDownloadState("loading")
    try {
      await downloadXLSX(reservations, selectedMonth)
      setDownloadState("done")
      setTimeout(() => setDownloadState("idle"), 2500)
    } catch {
      setDownloadState("idle")
    }
  }

  // Preview: first 5 rows
  const previewRows = reservations.slice(0, 5)

  return (
    <div
      className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-8 pb-36 relative overflow-hidden"
      style={{ backgroundColor: "var(--ani-background)" }}
    >
      {/* Dot grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.055) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full blur-[140px] pointer-events-none" style={{ backgroundColor: "rgba(0,112,192,0.05)" }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-[110px] pointer-events-none" style={{ backgroundColor: "rgba(0,176,80,0.05)" }} />

      <div className="w-full max-w-[560px] z-10">

        {/* Page header */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-[2.6rem] font-black tracking-tight leading-none" style={{ color: "var(--ani-on-surface)" }}>
              Reportes
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--ani-on-surface-variant)" }}>
              Descarga el historial de actividad por mes · {CURRENT_YEAR}
            </p>
          </div>

          <div
            className="flex flex-col items-center px-5 py-3.5 rounded-2xl shrink-0"
            style={{
              backgroundColor: "white",
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0 2px 16px rgba(0,0,0,0.06)",
            }}
          >
            {isLoading ? (
              <span className="w-7 h-7 border-2 border-gray-200 border-t-green-600 rounded-full animate-spin" />
            ) : (
              <span className="text-[2.2rem] font-black leading-none" style={{ color: "var(--ani-primary)" }}>
                {reservations.length}
              </span>
            )}
            <span className="text-[9px] uppercase tracking-widest mt-1" style={{ color: "var(--ani-on-surface-variant)" }}>
              registros
            </span>
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: "white",
            border: "1px solid rgba(0,0,0,0.08)",
            boxShadow: "0 8px 48px rgba(0,0,0,0.09), 0 1px 4px rgba(0,0,0,0.04)",
          }}
        >
          {/* Card header */}
          <div className="flex items-center justify-between px-8 pt-6 pb-5" style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
            <div>
              <h2 className="text-sm font-bold" style={{ color: "var(--ani-on-surface)" }}>
                Seleccionar mes
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--ani-on-surface-variant)" }}>
                El reporte incluye todas las reservas del mes seleccionado
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-lg" style={{ backgroundColor: "#e8f5ee", border: "1px solid #b8ddc8" }}>
              <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: "#1e7a46" }}>
                Excel · .xlsx
              </span>
            </div>
          </div>

          {/* Month selector + year badge */}
          <div className="px-8 py-5 flex items-end gap-4">
            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-[10px] uppercase tracking-wider font-bold ml-0.5" style={{ color: "var(--ani-on-surface-variant)" }}>
                Mes
              </label>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="w-full h-12 pl-4 pr-10 appearance-none rounded-xl text-sm font-semibold focus:outline-none cursor-pointer"
                  style={{
                    backgroundColor: "var(--ani-background)",
                    border: "1.5px solid rgba(0,0,0,0.10)",
                    color: "var(--ani-on-surface)",
                  }}
                >
                  {AVAILABLE_MONTHS.map(({ label, idx }) => (
                    <option key={idx} value={idx}>{label}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]" style={{ color: "var(--ani-on-surface-variant)" }}>
                  expand_more
                </span>
              </div>
            </div>

            {/* Año fijo */}
            <div
              className="h-12 px-5 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--ani-background)",
                border: "1.5px solid rgba(0,0,0,0.10)",
              }}
            >
              <span className="text-sm font-black" style={{ color: "var(--ani-on-surface)" }}>
                {CURRENT_YEAR}
              </span>
            </div>
          </div>

          {/* Excel preview */}
          <div className="px-8 pb-6">
            <div
              className="rounded-xl overflow-hidden"
              style={{ border: "1.5px solid #b8d9b0", boxShadow: "0 2px 16px rgba(33,115,70,0.07)" }}
            >
              {/* Title bar */}
              <div className="px-4 py-2.5 flex items-center gap-2.5" style={{ backgroundColor: "#1e7a46" }}>
                <span className="material-symbols-outlined text-[16px] text-white opacity-80">table_chart</span>
                <span className="text-white text-[11px] font-bold tracking-wide">
                  ANISpace — {MONTHS[selectedMonth]} {CURRENT_YEAR}
                </span>
              </div>

              {/* Spreadsheet */}
              <div style={{ backgroundColor: "white", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "10px", tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: "22px" }} />
                    <col style={{ width: "72px" }} />
                    <col style={{ width: "90px" }} />
                    <col style={{ width: "60px" }} />
                    <col />
                    <col style={{ width: "44px" }} />
                    <col style={{ width: "44px" }} />
                  </colgroup>
                  <thead>
                    <tr style={{ backgroundColor: "#d9ead3" }}>
                      {["N°", "ENCARGADO", "VICEPRESIDENCIA", "SALA", "ACTIVIDAD", "INICIO", "FIN"].map((h, i, arr) => (
                        <th
                          key={h}
                          style={{
                            padding: "6px 6px",
                            textAlign: "left",
                            borderRight: i < arr.length - 1 ? "1px solid #b8d9b0" : "none",
                            borderBottom: "2px solid #1e7a46",
                            color: "#1a3a25",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            fontSize: "8.5px",
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {isLoading ? (
                      <tr>
                        <td colSpan={7} style={{ padding: "20px", textAlign: "center", color: "#aaa", fontSize: "11px" }}>
                          Cargando datos…
                        </td>
                      </tr>
                    ) : previewRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: "20px", textAlign: "center", color: "#aaa", fontSize: "11px" }}>
                          Sin reservas en {MONTHS[selectedMonth]}
                        </td>
                      </tr>
                    ) : (
                      previewRows.map((r, i) => (
                        <PreviewRow key={r.id} reservation={r} index={i} />
                      ))
                    )}
                    {reservations.length > 5 && (
                      <tr style={{ backgroundColor: "#f9fdf9" }}>
                        <td colSpan={7} style={{ padding: "6px 8px", textAlign: "center", color: "#1e7a46", fontSize: "9.5px", fontWeight: 700 }}>
                          + {reservations.length - 5} registros más en el archivo
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="px-4 py-2 flex items-center justify-between" style={{ backgroundColor: "#e8f5ee", borderTop: "1px solid #c6d9c0" }}>
                <span style={{ fontSize: "9px", fontWeight: 700, color: "#1e7a46", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Hoja 1 — Reservas
                </span>
                <span style={{ fontSize: "9px", color: "#999" }}>
                  {reservations.length} registros · {MONTHS[selectedMonth]} {CURRENT_YEAR}
                </span>
              </div>
            </div>
          </div>

          {/* Download button */}
          <div className="px-8 pb-8 pt-1">
            <button
              onClick={handleDownload}
              disabled={downloadState === "loading" || isLoading || reservations.length === 0}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              className="w-full h-14 rounded-xl font-bold text-sm flex items-center justify-center gap-3 transition-all duration-300 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor:
                  downloadState === "done"    ? "#1e7a46"
                  : downloadState === "loading" ? "rgba(17,17,17,0.75)"
                  : btnHovered                 ? "#2a2a2a"
                  : "#111",
                color: "white",
                boxShadow:
                  downloadState === "done"    ? "0 4px 20px rgba(30,122,70,0.35)"
                  : downloadState === "loading" ? "none"
                  : btnHovered                 ? "0 6px 32px rgba(0,0,0,0.35)"
                  : "0 4px 24px rgba(0,0,0,0.22)",
                transform: btnHovered && downloadState === "idle" ? "translateY(-1px)" : "translateY(0)",
              }}
            >
              <span className={`material-symbols-outlined text-[20px] ${downloadState === "loading" ? "animate-spin" : ""}`}>
                {downloadState === "loading" ? "sync" : downloadState === "done" ? "check_circle" : "download"}
              </span>
              <span>
                {downloadState === "loading" ? "Generando archivo…"
                  : downloadState === "done"  ? "¡Descarga completada!"
                  : reservations.length === 0 ? `Sin registros en ${MONTHS[selectedMonth]}`
                  : `Descargar Excel — ${reservations.length} registros`}
              </span>
            </button>

            <p className="text-center mt-3 text-[10px] uppercase tracking-[0.18em]" style={{ color: "rgba(0,0,0,0.28)" }}>
              Formato: Excel · .xlsx
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function PreviewRow({ reservation: r, index: i }: { reservation: IReservation; index: number }) {
  const color = roomColor(r.room)
  return (
    <tr style={{ backgroundColor: i % 2 === 0 ? "white" : "#f4fbf6", borderBottom: "1px solid #e8f4ea" }}>
      <td style={{ padding: "5px 6px", color: "#bbb", textAlign: "center", fontFamily: "monospace", fontSize: "9px", borderRight: "1px solid #e8f0e5" }}>
        {i + 1}
      </td>
      <td style={{ padding: "5px 6px", color: "#444", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderRight: "1px solid #e8f0e5", fontSize: "9.5px" }}>
        {r.responsible}
      </td>
      <td style={{ padding: "5px 6px", color: "#555", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderRight: "1px solid #e8f0e5", fontSize: "9px" }}>
        {r.vicepresidency}
      </td>
      <td style={{ padding: "5px 6px", borderRight: "1px solid #e8f0e5", whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "7px", height: "7px", borderRadius: "2px", backgroundColor: color, flexShrink: 0, display: "inline-block" }} />
          <span style={{ fontWeight: 700, color: "#111", fontSize: "9.5px" }}>{roomLabel(r.room)}</span>
        </span>
      </td>
      <td style={{ padding: "5px 6px", color: "#444", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderRight: "1px solid #e8f0e5", fontSize: "9.5px" }}>
        {r.title}
      </td>
      <td style={{ padding: "5px 6px", color: "#1e7a46", fontWeight: 700, fontFamily: "monospace", fontSize: "9.5px", borderRight: "1px solid #e8f0e5" }}>
        {fmtTime(r.start)}
      </td>
      <td style={{ padding: "5px 6px", color: "#999", fontFamily: "monospace", fontSize: "9.5px" }}>
        {fmtTime(r.end)}
      </td>
    </tr>
  )
}
