"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import toast from "react-hot-toast"
import {
  createReservation,
  updateReservation,
  deleteReservation,
  getReservationsByDate,
  getReservationsByWeek,
  getReservationsByMonth,
  type CreateReservationPayload,
} from "@/lib/firebase/reservations"

function toDateKey(date: Date): string {
  return date.toISOString().split("T")[0]
}

export function useReservationsByDate(date: Date) {
  return useQuery({
    queryKey: ["reservations", toDateKey(date)],
    queryFn: () => getReservationsByDate(date),
    staleTime: 1000 * 30,
  })
}

export function useReservationsByWeek(weekStart: Date, weekEnd: Date) {
  const key = `${toDateKey(weekStart)}_${toDateKey(weekEnd)}`
  return useQuery({
    queryKey: ["reservations-week", key],
    queryFn: () => getReservationsByWeek(weekStart, weekEnd),
    staleTime: 1000 * 30,
  })
}

export function useReservationsByMonth(year: number, month: number) {
  return useQuery({
    queryKey: ["reservations-month", year, month],
    queryFn: () => getReservationsByMonth(year, month),
    staleTime: 1000 * 60,
  })
}

export function useReservationsRange(enabled: boolean) {
  const from = new Date(); from.setDate(from.getDate() - 7);  from.setHours(0,0,0,0)
  const to   = new Date(); to.setDate(to.getDate() + 90);     to.setHours(23,59,59,999)
  return useQuery({
    queryKey: ["reservations-search-range"],
    queryFn:  () => getReservationsByWeek(from, to),
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}

function invalidateAll(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["reservations"] })
  queryClient.invalidateQueries({ queryKey: ["reservations-week"] })
}

export function useCreateReservation(date: Date) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateReservationPayload) => createReservation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations", toDateKey(date)] })
      queryClient.invalidateQueries({ queryKey: ["reservations-week"] })
      toast.success("Reunión creada correctamente")
    },
    onError: () => {
      toast.error("Error al guardar. Verifica tu conexión e intenta de nuevo.")
    },
  })
}

export function useUpdateReservation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateReservationPayload }) =>
      updateReservation(id, payload),
    onSuccess: () => {
      invalidateAll(queryClient)
      toast.success("Reunión actualizada")
    },
    onError: () => {
      toast.error("Error al actualizar la reunión.")
    },
  })
}

export function useDeleteReservation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteReservation(id),
    onSuccess: () => {
      invalidateAll(queryClient)
      toast.success("Reunión eliminada")
    },
    onError: () => {
      toast.error("Error al eliminar la reunión.")
    },
  })
}
