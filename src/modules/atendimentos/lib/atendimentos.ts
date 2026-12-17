import type {
  AttendanceCounts,
  AttendanceFilter,
  AttendanceItem,
  AttendanceStatus,
} from '@/modules/atendimentos/types/atendimentos'

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  scheduled: 'Agendado',
  confirmed: 'Confirmado',
  waiting: 'Aguardando',
  called: 'Chamado',
  in_progress: 'Em atendimento',
  completed: 'Atendido',
  no_show: 'Não aguardou',
}

export const LIVE = new Set<AttendanceStatus>(['waiting', 'called', 'in_progress'])

export const METHOD_LABEL: Record<string, string> = { PIX: 'Pix', CASH: 'Dinheiro', CARD: 'Cartão' }

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatCents(value: number) {
  return money.format(value / 100)
}

export function waitLabel(iso: string | null, now: number) {
  if (!iso) return ''
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`
}

export function longDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function isDesk(role: string) {
  return role === 'OWNER' || role === 'ADMIN' || role === 'RECEPTION'
}

export function isClinical(role: string) {
  return role === 'OWNER' || role === 'ADMIN' || role === 'DENTIST'
}

export function countAttendance(items: AttendanceItem[]): AttendanceCounts {
  const result: AttendanceCounts = { clinica: 0, agendados: 0, atendidos: 0, todos: items.length, faltas: 0 }
  for (const item of items) {
    if (LIVE.has(item.status)) result.clinica += 1
    if (item.status === 'scheduled' || item.status === 'confirmed') result.agendados += 1
    if (item.status === 'completed') result.atendidos += 1
    if (item.status === 'no_show') result.faltas += 1
  }
  return result
}

export function filterAttendance(items: AttendanceItem[], filter: AttendanceFilter) {
  return items.filter((item) => {
    if (filter === 'clinica') return LIVE.has(item.status)
    if (filter === 'agendados') return item.status === 'scheduled' || item.status === 'confirmed'
    if (filter === 'atendidos') return item.status === 'completed' || item.status === 'no_show'
    return true
  })
}
