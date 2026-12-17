export type AttendanceStatus = 'scheduled' | 'confirmed' | 'waiting' | 'called' | 'in_progress' | 'completed' | 'no_show'

export type AttendanceFilter = 'clinica' | 'agendados' | 'atendidos' | 'todos'

export type AttendanceItem = {
  id: string
  status: AttendanceStatus
  time: string
  arrivedAt: string | null
  calledRoom: string | null
  walkIn: boolean
  patient: { id: string; name: string }
  professional: { id: string; name: string; roomName: string | null }
  service: string
  priceCents: number
  paidCents: number
}

export type AttendanceTask = {
  id: string
  title: string
  dueAt: string | null
  doneAt: string | null
  patientName: string | null
}

export type AttendanceProfessional = {
  id: string
  name: string
  roomName: string | null
}

export type AttendanceCashEntry = {
  id: string
  amountCents: number
  method: string | null
  time: string
  patientName: string
}

export type AttendanceCash = {
  totalCents: number
  byMethod: Record<string, number>
  items: AttendanceCashEntry[]
}

export type DayBoard = {
  date: string
  role: string
  items: AttendanceItem[]
  tasks: AttendanceTask[]
  cash: AttendanceCash | null
  professionals: AttendanceProfessional[]
}

export type AttendanceCounts = {
  clinica: number
  agendados: number
  atendidos: number
  todos: number
  faltas: number
}
