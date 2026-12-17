'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import { Suspense, createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clinicFetch } from '@/lib/clinic-api'
import { useActiveSession } from '@/modules/auth/hooks/useActiveSession'
import { readAccessToken } from '@/modules/auth/session'
import {
  averageWaitMinutes,
  countAttendance,
  filterAttendance,
  isClinical,
  isDesk,
  longDate,
} from '@/modules/atendimentos/lib/atendimentos'
import type { AttendanceFilter, AttendanceItem, DayBoard } from '@/modules/atendimentos/types/atendimentos'

type ActInput = { path: string; body?: unknown; ok: string }

type AtendimentosContextValue = {
  filter: AttendanceFilter
  setFilter: (filter: AttendanceFilter) => void
  mine: boolean
  setMine: (mine: boolean) => void
  intakeOn: boolean
  setIntakeOn: (on: boolean) => void
  averageWaitMinutes: number | null
  now: number
  toast: string
  error: string
  boardError: string
  loading: boolean
  dateLabel: string
  hasBoard: boolean
  desk: boolean
  clinical: boolean
  counts: ReturnType<typeof countAttendance>
  visible: AttendanceItem[]
  cash: DayBoard['cash']
  professionals: DayBoard['professionals']
  openTasks: DayBoard['tasks']
  pending: boolean
  addOpen: boolean
  setAddOpen: (open: boolean) => void
  payFor: AttendanceItem | null
  setPayFor: (item: AttendanceItem | null) => void
  arrive: (item: AttendanceItem) => void
  miss: (item: AttendanceItem) => void
  call: (item: AttendanceItem) => void
  startOrFinish: (item: AttendanceItem) => void
  openTv: () => void
  completeTask: (id: string) => void
  walkInDone: (name: string) => void
  payDone: () => void
}

const AtendimentosContext = createContext<AtendimentosContextValue | null>(null)

export function AtendimentosProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false)

  return (
    <AtendimentosState active={active}>
      <Suspense fallback={null}>
        <AttendanceRouteProbe onActive={setActive} />
      </Suspense>
      {children}
    </AtendimentosState>
  )
}

function AttendanceRouteProbe({ onActive }: { onActive: (active: boolean) => void }) {
  const pathname = usePathname()
  const active = pathname === '/atendimentos'

  useEffect(() => {
    onActive(active)
  }, [active, onActive])

  return null
}

function AtendimentosState({ active, children }: { active: boolean; children: ReactNode }) {
  const client = useQueryClient()
  const session = useActiveSession(readAccessToken())
  const [filter, setFilter] = useState<AttendanceFilter>('clinica')
  const [mine, setMine] = useState(false)
  const [intakeOn, setIntakeOn] = useState(true)
  const [now, setNow] = useState(0)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [payFor, setPayFor] = useState<AttendanceItem | null>(null)

  const board = useQuery({
    queryKey: ['attendance', 'day', mine],
    enabled: active,
    queryFn: async () => {
      setNow(Date.now())
      return clinicFetch<{ data: DayBoard }>(`/api/attendance/day${mine ? '?mine=1' : ''}`)
    },
    refetchInterval: active ? 20000 : false,
  })

  const act = useMutation({
    mutationFn: async (input: ActInput) => {
      await clinicFetch(`/api/attendance/${input.path}`, {
        method: 'POST',
        body: JSON.stringify(input.body ?? {}),
      })
      return input.ok
    },
    onSuccess: async (ok) => {
      setError('')
      setToast(ok)
      window.setTimeout(() => setToast(''), 3200)
      await client.invalidateQueries({ queryKey: ['attendance', 'day'] })
    },
    onError: (err: Error) => setError(err.message),
  })

  const data = board.data?.data
  const items = useMemo(() => data?.items ?? [], [data])
  const counts = useMemo(() => countAttendance(items), [items])
  const visible = filterAttendance(items, filter)
  const openTasks = (data?.tasks ?? []).filter((task) => !task.doneAt)
  const role = data?.role || session.data?.role || ''
  const waitMinutes = useMemo(() => (now ? averageWaitMinutes(items, now) : null), [items, now])

  const value = useMemo<AtendimentosContextValue>(
    () => ({
      filter,
      setFilter,
      mine,
      setMine,
      intakeOn,
      setIntakeOn,
      averageWaitMinutes: waitMinutes,
      now,
      toast,
      error,
      boardError: active && board.error instanceof Error ? board.error.message : '',
      loading: active && board.isPending,
      dateLabel: data ? longDate(data.date) : 'Carregando o dia…',
      hasBoard: Boolean(data),
      desk: isDesk(role),
      clinical: isClinical(role),
      counts,
      visible,
      cash: data?.cash ?? null,
      professionals: data?.professionals ?? [],
      openTasks,
      pending: act.isPending,
      addOpen,
      setAddOpen,
      payFor,
      setPayFor,
      arrive: (item) => act.mutate({ path: `appointments/${item.id}/arrive`, ok: `${item.patient.name} na fila.` }),
      miss: (item) => act.mutate({ path: `appointments/${item.id}/miss`, ok: 'Marcado como não aguardou.' }),
      call: (item) => {
        act.mutate(
          {
            path: `appointments/${item.id}/call`,
            body: { room: item.professional.roomName || 'Consultório 1' },
            ok: `Chamado na TV: ${item.patient.name}`,
          },
          {
            onSuccess: () => {
              try {
                const canal = new BroadcastChannel('smile-sync-tv')
                canal.postMessage({ t: 'chamada', id: item.id })
                canal.close()
              } catch {
                // navegador sem BroadcastChannel
              }
            },
          },
        )
      },
      startOrFinish: (item) =>
        act.mutate({
          path: `appointments/${item.id}/${item.status === 'in_progress' ? 'finish' : 'start'}`,
          ok: item.status === 'in_progress' ? 'Atendimento finalizado.' : 'Atendimento iniciado.',
        }),
      openTv: () => {
        const opened = window.open('/tv', '_blank', 'noopener')
        if (!opened) setError('Não foi possível abrir a TV.')
      },
      completeTask: (id) => {
        void clinicFetch(`/api/tasks/${id}/done`, { method: 'POST', body: '{}' }).then(() =>
          client.invalidateQueries({ queryKey: ['attendance', 'day'] }),
        )
      },
      walkInDone: (name) => {
        setAddOpen(false)
        setFilter('clinica')
        setToast(`${name} entrou na fila.`)
        void client.invalidateQueries({ queryKey: ['attendance', 'day'] })
      },
      payDone: () => {
        setPayFor(null)
        setToast('Pagamento registrado no caixa.')
        void client.invalidateQueries({ queryKey: ['attendance', 'day'] })
      },
    }),
    [act, active, addOpen, board.error, board.isPending, client, counts, data, filter, intakeOn, mine, now, openTasks, payFor, role, toast, error, visible, waitMinutes],
  )

  return <AtendimentosContext.Provider value={value}>{children}</AtendimentosContext.Provider>
}

export function useOptionalAtendimentos() {
  return useContext(AtendimentosContext)
}

export function useAtendimentos() {
  const value = useOptionalAtendimentos()
  if (!value) {
    throw new Error('useAtendimentos deve ser usado dentro de AtendimentosProvider')
  }
  return value
}
