"use client"

import { useState, useEffect } from "react"
import { VICEPRESIDENCIAS, MEETING_TYPES, ROOMS } from "@/lib/constants/rooms"
import type { ReservationFormData, RoomId, MeetingType, IReservation } from "@/lib/types"
import { useCreateReservation, useUpdateReservation } from "@/hooks/useReservations"

const INITIAL_FORM: ReservationFormData = {
  title: "",
  responsible: "",
  vicepresidency: "",
  meetingType: "",
  room: "",
  date: "",
  startTime: "",
  endTime: "",
  isDoubleMeeting: false,
}

interface Props {
  open: boolean
  onClose: () => void
  targetDate: Date
  defaultStartTime?: string
  defaultEndTime?: string
  lockedRoom?: RoomId
  editingReservation?: IReservation
}

function toDateInput(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function toTimeInput(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
}

function combineDateTime(dateStr: string, timeStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number)
  const [hours, minutes] = timeStr.split(":").map(Number)
  return new Date(year, month - 1, day, hours, minutes, 0, 0)
}

export default function ReservationFormModal({
  open,
  onClose,
  targetDate,
  defaultStartTime,
  defaultEndTime,
  lockedRoom,
  editingReservation,
}: Props) {
  const [form, setForm] = useState<ReservationFormData>(INITIAL_FORM)
  const createMutation = useCreateReservation(targetDate)
  const updateMutation = useUpdateReservation()

  const isEditing = !!editingReservation
  const isPending = createMutation.isPending || updateMutation.isPending

  useEffect(() => {
    if (!open) return

    if (editingReservation) {
      setForm({
        title:           editingReservation.title,
        responsible:     editingReservation.responsible,
        vicepresidency:  editingReservation.vicepresidency,
        meetingType:     editingReservation.meetingType,
        room:            editingReservation.room,
        date:            toDateInput(editingReservation.start),
        startTime:       toTimeInput(editingReservation.start),
        endTime:         toTimeInput(editingReservation.end),
        isDoubleMeeting: editingReservation.isDoubleMeeting,
      })
    } else {
      setForm({
        ...INITIAL_FORM,
        room:      lockedRoom ?? "",
        date:      toDateInput(targetDate),
        startTime: defaultStartTime ?? "",
        endTime:   defaultEndTime ?? "",
      })
    }
  }, [open, editingReservation, lockedRoom, targetDate, defaultStartTime, defaultEndTime])

  if (!open) return null

  const handleChange = (field: keyof ReservationFormData, value: string | boolean) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === "room" && value !== "sala-1" && value !== "sala-2") {
        next.isDoubleMeeting = false
      }
      return next
    })
  }

  const canDoubleRoom = form.room === "sala-1" || form.room === "sala-2"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.room || !form.meetingType || !form.date) return

    const start = combineDateTime(form.date, form.startTime)
    const end   = combineDateTime(form.date, form.endTime)

    if (end <= start) {
      const { default: toast } = await import("react-hot-toast")
      toast.error("La hora de fin debe ser posterior a la de inicio.")
      return
    }

    const payload = {
      title:           form.title,
      responsible:     form.responsible,
      vicepresidency:  form.vicepresidency,
      meetingType:     form.meetingType as MeetingType,
      room:            form.room as RoomId,
      start,
      end,
      isDoubleMeeting: form.isDoubleMeeting,
    }

    try {
      if (isEditing && editingReservation) {
        await updateMutation.mutateAsync({ id: editingReservation.id, payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      setForm(INITIAL_FORM)
      onClose()
    } catch (err) {
      console.error("[ANISpace] Error al guardar en Firestore:", err)
    }
  }

  const handleCancel = () => {
    setForm(INITIAL_FORM)
    onClose()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(11,28,48,0.4)", backdropFilter: "blur(8px)" }}
        onClick={(e) => { if (e.target === e.currentTarget && !isPending) handleCancel() }}
      >
        <div className="glass-panel w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

          {/* Header */}
          <div className="p-5 md:p-8 pb-3 md:pb-4 flex justify-between items-start">
            <div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight" style={{ color: "var(--ani-primary)" }}>
                ANISpace
              </h2>
              <h3 className="text-lg md:text-xl font-semibold mt-1" style={{ color: "var(--ani-on-surface-variant)" }}>
                {isEditing ? "Editar Reunión" : "Crear Reunión"}
              </h3>
            </div>
            <button
              onClick={handleCancel}
              disabled={isPending}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 disabled:opacity-40"
            >
              <span className="material-symbols-outlined" style={{ color: "var(--ani-primary)" }}>close</span>
            </button>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="px-4 md:px-8 py-4 overflow-y-auto custom-scrollbar flex-1">
            <div className="space-y-6">

              {/* Fila 1: Nombre y Responsable */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Nombre de la reunión">
                  <input
                    type="text"
                    placeholder="Ej: Seguimiento MIPG"
                    value={form.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    required
                    className="ani-input"
                  />
                </Field>
                <Field label="Persona responsable">
                  <input
                    type="text"
                    placeholder="Nombre completo"
                    value={form.responsible}
                    onChange={(e) => handleChange("responsible", e.target.value)}
                    required
                    className="ani-input"
                  />
                </Field>
              </div>

              {/* Fila 2: Vicepresidencia */}
              <Field label="Vicepresidencia u Oficina">
                <SelectWrapper>
                  <select
                    value={form.vicepresidency}
                    onChange={(e) => handleChange("vicepresidency", e.target.value)}
                    required
                    className="ani-select"
                  >
                    <option value="">Seleccionar dependencia</option>
                    {VICEPRESIDENCIAS.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </SelectWrapper>
              </Field>

              {/* Fila 3: Sala y Tipo de reunión */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Field label="Sala">
                  {lockedRoom && !isEditing ? (
                    <div
                      className="flex items-center gap-2.5 px-4 py-3 rounded-lg"
                      style={{
                        border: `1.5px solid ${ROOMS[lockedRoom].color}`,
                        backgroundColor: `${ROOMS[lockedRoom].color}10`,
                      }}
                    >
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: ROOMS[lockedRoom].color }} />
                      <span className="font-semibold text-sm" style={{ color: ROOMS[lockedRoom].color }}>
                        {ROOMS[lockedRoom].label}
                      </span>
                      <span className="material-symbols-outlined text-[15px] ml-auto" style={{ color: ROOMS[lockedRoom].color }}>
                        lock
                      </span>
                    </div>
                  ) : (
                    <div className="relative">
                      {form.room && (
                        <div
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full pointer-events-none z-10"
                          style={{ backgroundColor: ROOMS[form.room as RoomId]?.color }}
                        />
                      )}
                      <select
                        value={form.room}
                        onChange={(e) => handleChange("room", e.target.value)}
                        required
                        className="ani-select"
                        style={{ paddingLeft: form.room ? "2rem" : "1rem" }}
                      >
                        <option value="">Seleccionar sala</option>
                        {(Object.entries(ROOMS) as [RoomId, typeof ROOMS[RoomId]][]).map(([id, r]) => (
                          <option key={id} value={id}>{r.label}</option>
                        ))}
                      </select>
                      <span
                        className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]"
                        style={{ color: "var(--ani-on-surface-variant)" }}
                      >
                        expand_more
                      </span>
                    </div>
                  )}
                </Field>

                <Field label="Tipo de reunión">
                  <div className="relative">
                    {form.meetingType && (
                      <div
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full pointer-events-none z-10"
                        style={{ backgroundColor: MEETING_TYPES.find((t) => t.value === form.meetingType)?.color }}
                      />
                    )}
                    <select
                      value={form.meetingType}
                      onChange={(e) => handleChange("meetingType", e.target.value)}
                      required
                      className="ani-select"
                      style={{ paddingLeft: form.meetingType ? "2rem" : "1rem" }}
                    >
                      <option value="">Seleccionar tipo</option>
                      {MEETING_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    <span
                      className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]"
                      style={{ color: "var(--ani-on-surface-variant)" }}
                    >
                      expand_more
                    </span>
                  </div>
                </Field>
              </div>

              {/* Fila 4: Fecha + Horas */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
                <Field label="Fecha">
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    required
                    className="ani-input"
                  />
                </Field>
                <Field label="Hora de inicio">
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => handleChange("startTime", e.target.value)}
                    required
                    className="ani-input"
                  />
                </Field>
                <Field label="Hora de finalización">
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => handleChange("endTime", e.target.value)}
                    required
                    className="ani-input"
                  />
                </Field>
              </div>

              {/* Reunión doble — solo sala-1 y sala-2, solo al crear */}
              {canDoubleRoom && !isEditing && (
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={form.isDoubleMeeting}
                      onChange={(e) => handleChange("isDoubleMeeting", e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className="w-11 h-6 rounded-full transition-colors duration-200"
                      style={{ backgroundColor: form.isDoubleMeeting ? "var(--ani-primary)" : "var(--ani-outline-variant)" }}
                    />
                    <div
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200"
                      style={{ transform: form.isDoubleMeeting ? "translateX(20px)" : "translateX(0)" }}
                    />
                  </div>
                  <div>
                    <span className="text-sm font-semibold" style={{ color: "var(--ani-on-surface)" }}>
                      Reunión doble
                    </span>
                    <p className="text-xs" style={{ color: "var(--ani-on-surface-variant)" }}>
                      Ocupa Sala 1 y Sala 2 simultáneamente
                    </p>
                  </div>
                </label>
              )}

            </div>
          </form>

          {/* Footer */}
          <div className="p-4 md:p-8 pt-4 md:pt-6 flex justify-end items-center gap-3 md:gap-4 border-t border-white/20">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isPending}
              className="px-6 py-3 text-xs font-semibold uppercase tracking-widest border rounded-lg transition-all hover:bg-black/5 active:scale-95 disabled:opacity-40"
              style={{ borderColor: "var(--ani-primary)", color: "var(--ani-primary)" }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={isPending}
              className="px-8 py-3 text-xs font-semibold uppercase tracking-widest rounded-lg transition-all hover:opacity-90 shadow-lg active:scale-95 disabled:opacity-60 flex items-center gap-2"
              style={{ backgroundColor: "var(--ani-primary)", color: "var(--ani-on-primary)" }}
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isEditing ? "Actualizando…" : "Guardando…"}
                </>
              ) : (
                isEditing ? "Actualizar" : "Agregar"
              )}
            </button>
          </div>

        </div>
      </div>

      <style jsx>{`
        .ani-input {
          width: 100%;
          background: white;
          border: 1px solid var(--ani-outline-variant);
          border-radius: 0.5rem;
          padding: 0.75rem 1rem;
          font-size: 1rem;
          color: var(--ani-on-surface);
          transition: border-color 0.15s;
          outline: none;
        }
        .ani-input:focus {
          border-color: var(--ani-primary);
        }
        .ani-select {
          width: 100%;
          background: white;
          border: 1px solid var(--ani-outline-variant);
          border-radius: 0.5rem;
          padding: 0.75rem 2.5rem 0.75rem 1rem;
          font-size: 1rem;
          color: var(--ani-on-surface);
          appearance: none;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s;
        }
        .ani-select:focus {
          border-color: var(--ani-primary);
        }
      `}</style>
    </>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label
        className="block text-xs font-semibold uppercase tracking-widest"
        style={{ color: "var(--ani-on-surface-variant)" }}
      >
        {label}
      </label>
      {children}
    </div>
  )
}

function SelectWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <span
        className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[20px]"
        style={{ color: "var(--ani-on-surface-variant)" }}
      >
        expand_more
      </span>
    </div>
  )
}
