'use client'

import type { ReactNode } from 'react'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'
import type { AttendanceFilter } from '@/modules/atendimentos/types/atendimentos'

function Stat({
  label,
  value,
  hint,
  active,
  onClick,
}: {
  label: string
  value: number
  hint?: string
  active?: boolean
  onClick?: () => void
}) {
  const className = `rounded-2xl border p-4 text-left ${active ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white'}`
  const body: ReactNode = (
    <>
      <p className={`text-sm ${active ? 'text-slate-200' : 'text-slate-500'}`}>
        {label}
      </p>
      <p className='mt-1 text-3xl font-semibold'>{value}</p>
      {hint ? (
        <p
          className={`text-xs ${active ? 'text-slate-300' : 'text-slate-500'}`}
        >
          {hint}
        </p>
      ) : null}
    </>
  )
  if (!onClick) return <div className={className}>{body}</div>
  return (
    <button type='button' className={className} onClick={onClick}>
      {body}
    </button>
  )
}

export function AttendanceStats() {
  const { counts, filter, setFilter, openTasks } = useAtendimentos()

  function select(next: AttendanceFilter) {
    setFilter(next)
  }

  return (
    <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
      <Stat
        label='Na clínica agora'
        value={counts.clinica}
        active={filter === 'clinica'}
        onClick={() => select('clinica')}
      />
      <Stat
        label='Ainda vão chegar'
        value={counts.agendados}
        active={filter === 'agendados'}
        onClick={() => select('agendados')}
      />
      <Stat
        label='Atendidos'
        value={counts.atendidos}
        hint={
          counts.faltas
            ? `${counts.faltas} não aguardou`
            : 'nenhuma desistência'
        }
        active={filter === 'atendidos'}
        onClick={() => select('atendidos')}
      />
      <Stat
        label='Tarefas abertas'
        value={openTasks.length}
        hint='retornos, cobranças e recados'
      />
    </div>
  )
}
