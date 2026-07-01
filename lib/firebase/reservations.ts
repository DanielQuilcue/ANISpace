import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  query,
  where,
  Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"
import type { IReservation, RoomId, MeetingType } from "@/lib/types"
import { MEETING_TYPES } from "@/lib/constants/rooms"

const COL = "reservations"

export interface CreateReservationPayload {
  title: string
  responsible: string
  vicepresidency: string
  meetingType: MeetingType
  room: RoomId
  start: Date
  end: Date
  isDoubleMeeting: boolean
}

function docToReservation(id: string, data: Record<string, unknown>): IReservation {
  return {
    id,
    title:          data.title as string,
    responsible:    data.responsible as string,
    vicepresidency: data.vicepresidency as string,
    meetingType:    data.meetingType as MeetingType,
    room:           data.room as RoomId,
    color:          data.color as string,
    start:          (data.start as Timestamp).toDate(),
    end:            (data.end as Timestamp).toDate(),
    isDoubleMeeting: data.isDoubleMeeting as boolean,
    createdAt:      (data.createdAt as Timestamp).toDate(),
    createdBy:      data.createdBy as string,
  }
}

export async function createReservation(payload: CreateReservationPayload): Promise<void> {
  const color = MEETING_TYPES.find((t) => t.value === payload.meetingType)?.color ?? "#888888"

  const doc = {
    title:          payload.title,
    responsible:    payload.responsible,
    vicepresidency: payload.vicepresidency,
    meetingType:    payload.meetingType,
    room:           payload.room,
    color,
    start:          Timestamp.fromDate(payload.start),
    end:            Timestamp.fromDate(payload.end),
    isDoubleMeeting: payload.isDoubleMeeting,
    createdAt:      Timestamp.now(),
    createdBy:      "anonymous",
  }

  await addDoc(collection(db, COL), doc)

  if (payload.isDoubleMeeting && (payload.room === "sala-1" || payload.room === "sala-2")) {
    const mirrorRoom: RoomId = payload.room === "sala-1" ? "sala-2" : "sala-1"
    await addDoc(collection(db, COL), { ...doc, room: mirrorRoom })
  }
}

export async function getReservationsByWeek(weekStart: Date, weekEnd: Date): Promise<IReservation[]> {
  const start = new Date(weekStart)
  start.setHours(0, 0, 0, 0)

  const end = new Date(weekEnd)
  end.setHours(23, 59, 59, 999)

  const q = query(
    collection(db, COL),
    where("start", ">=", Timestamp.fromDate(start)),
    where("start", "<=", Timestamp.fromDate(end)),
  )

  const snap = await getDocs(q)
  return snap.docs
    .map((d) => docToReservation(d.id, d.data()))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}

export async function getReservationsByMonth(year: number, month: number): Promise<IReservation[]> {
  const start = new Date(year, month, 1, 0, 0, 0, 0)
  const end   = new Date(year, month + 1, 0, 23, 59, 59, 999)

  const q = query(
    collection(db, COL),
    where("start", ">=", Timestamp.fromDate(start)),
    where("start", "<=", Timestamp.fromDate(end)),
  )

  const snap = await getDocs(q)
  return snap.docs
    .map((d) => docToReservation(d.id, d.data()))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}

export async function deleteReservation(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id))
}

export async function updateReservation(
  id: string,
  payload: CreateReservationPayload,
): Promise<void> {
  const color = MEETING_TYPES.find((t) => t.value === payload.meetingType)?.color ?? "#888888"
  await updateDoc(doc(db, COL, id), {
    title:           payload.title,
    responsible:     payload.responsible,
    vicepresidency:  payload.vicepresidency,
    meetingType:     payload.meetingType,
    room:            payload.room,
    color,
    start:           Timestamp.fromDate(payload.start),
    end:             Timestamp.fromDate(payload.end),
    isDoubleMeeting: payload.isDoubleMeeting,
  })
}

export async function getReservationsByDate(date: Date): Promise<IReservation[]> {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)

  const end = new Date(date)
  end.setHours(23, 59, 59, 999)

  const q = query(
    collection(db, COL),
    where("start", ">=", Timestamp.fromDate(start)),
    where("start", "<=", Timestamp.fromDate(end)),
  )

  const snap = await getDocs(q)
  return snap.docs
    .map((d) => docToReservation(d.id, d.data()))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}
