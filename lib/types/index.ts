export type RoomId = "auditorio" | "sala-1" | "sala-2" | "bienestar"

export type MeetingType =
  | "audiencia"
  | "capacitacion"
  | "charla"
  | "reunion-sencilla"
  | "mesa-tecnica"
  | "socializacion"
  | "otros"

export interface IReservation {
  id: string
  title: string
  responsible: string
  vicepresidency: string
  meetingType: MeetingType
  room: RoomId
  color: string
  start: Date
  end: Date
  isDoubleMeeting: boolean
  createdAt: Date
  createdBy: string
}

export type ReservationFormData = {
  title: string
  responsible: string
  vicepresidency: string
  meetingType: MeetingType | ""
  room: RoomId | ""
  date: string      // "YYYY-MM-DD"
  startTime: string // "HH:MM"
  endTime: string   // "HH:MM"
  isDoubleMeeting: boolean
}
