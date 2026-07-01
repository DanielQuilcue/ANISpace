import type { RoomId } from "@/lib/types"

export const ROOMS: Record<RoomId, { label: string; color: string; capacity: string; icon: string; description: string }> = {
  "auditorio": {
    label: "Auditorio",
    color: "#7f7f7f",
    capacity: "120 pers.",
    icon: "theaters",
    description: "Auditorio",
  },
  "sala-1": {
    label: "Sala 1",
    color: "#0070c0",
    capacity: "12 pers.",
    icon: "co_present",
    description: "Sala 1",
  },
  "sala-2": {
    label: "Sala 2",
    color: "#e5772e",
    capacity: "8 pers.",
    icon: "meeting_room",
    description: "Sala 2",
  },
  "bienestar": {
    label: "Bienestar",
    color: "#00b050",
    capacity: "15 pers.",
    icon: "self_improvement",
    description: "Bienestar",
  },
}

export const ROOM_IDS = Object.keys(ROOMS) as RoomId[]

export const VICEPRESIDENCIAS = [
  "Presidencia",
  "Oficina de Control Interno",
  "Oficina de Comunicaciones",
  "Vp. de Planeación, Riesgos y Entorno",
  "Vp. Jurídica",
  "Vp. de Estructuración",
  "Vp. de Gestión Corporativa",
  "Vp. Ejecutiva",
  "Vp. de Gestión Contractual",
  "Sindicato (SEANI)",
]

export const MEETING_TYPES = [
  { value: "audiencia",       label: "Audiencia",                color: "#ee3731" },
  { value: "capacitacion",    label: "Capacitación, taller, curso", color: "#4caf50" },
  { value: "charla",          label: "Charla",                   color: "#2196f3" },
  { value: "reunion-sencilla",label: "Reunión sencilla",         color: "#fbff6f" },
  { value: "mesa-tecnica",    label: "Mesa técnica",             color: "#9876fa" },
  { value: "socializacion",   label: "Socialización",            color: "#f89944" },
  { value: "otros",           label: "Otros",                    color: "#f361c6" },
]
