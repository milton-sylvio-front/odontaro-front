'use client'

import type { ReactNode } from 'react'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'
import type { AttendanceFilter } from '@/modules/atendimentos/types/atendimentos'

function ClinicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className={className} fill='none' stroke='currentColor' strokeWidth='1.7'>
      <path strokeLinecap='round' strokeLinejoin='round' d='M4 20.5V9.5L12 4.5l8 5v11' />
      <path strokeLinecap='round' d='M9 20.5v-6h6v6M12 9.5v3M10.5 11h3' />
    </svg>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className={className} fill='none' stroke='currentColor' strokeWidth='1.7'>
      <rect x='3.5' y='5' width='17' height='15' rx='2' />
      <path strokeLinecap='round' d='M8 3.5v3M16 3.5v3M3.5 10h17' />
    </svg>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className={className} fill='none' stroke='currentColor' strokeWidth='1.7'>
      <circle cx='12' cy='12' r='8' />
      <path strokeLinecap='round' strokeLinejoin='round' d='m8.5 12.2 2.3 2.3 4.7-5' />
    </svg>
  )
}

function TaskIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className={className} fill='none' stroke='currentColor' strokeWidth='1.7'>
      <rect x='6' y='3.5' width='12' height='17' rx='2' />
      <path strokeLinecap='round' d='M9 8.5h6M9 12h6M9 15.5h3.5' />
    </svg>
  )
}

function Ring({ percent, light }: { percent: number; light?: boolean }) {
  const radius = 11
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference

  return (
    <span className={`absolute right-4 top-4 inline-flex items-center gap-1 text-[11px] font-semibold ${light ? 'text-white/80' : 'text-slate-400'}`}>
      <svg width='28' height='28' viewBox='0 0 28 28' aria-hidden='true'>
        <circle cx='14' cy='14' r={radius} fill='none' stroke={light ? 'rgba(255,255,255,0.28)' : '#e6eaec'} strokeWidth='3' />
        <circle
          cx='14'
          cy='14'
          r={radius}
          fill='none'
          stroke={light ? '#ffffff' : '#004953'}
          strokeWidth='3'
          strokeLinecap='round'
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform='rotate(-90 14 14)'
        />
      </svg>
      {percent}%
    </span>
  )
}

function Stat({
  icon,
  label,
  value,
  hint,
  active,
  onClick,
  corner,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
  hint: string
  active?: boolean
  onClick?: () => void
  corner?: ReactNode
}) {
  const className = `relative flex min-h-[158px] flex-col items-center justify-center rounded-[22px] px-4 py-5 text-center shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
    active ? 'bg-primary text-white' : 'border border-slate-200/80 bg-white text-ink hover:border-slate-300'
  }`
  const body = (
    <>
      {corner}
      <span className={active ? 'text-white' : 'text-primary'}>{icon}</span>
      <p className={`mt-2 text-sm font-medium ${active ? 'text-white/90' : 'text-slate-600'}`}>{label}</p>
      <p className='mt-1 text-4xl font-semibold tracking-tight'>{value}</p>
      <p className={`mt-1 text-xs ${active ? 'text-white/70' : 'text-slate-400'}`}>{hint}</p>
    </>
  )

  if (!onClick) return <div className={className}>{body}</div>
  return (
    <button type='button' className={className} aria-pressed={active} onClick={onClick}>
      {body}
    </button>
  )
}

export function AttendanceStats() {
  const { counts, filter, setFilter, openTasks, averageWaitMinutes: wait } = useAtendimentos()
  const iconClass = 'h-6 w-6'
  const percent = counts.todos === 0 ? 0 : Math.round((counts.atendidos / counts.todos) * 100)

  function select(next: AttendanceFilter) {
    setFilter(next)
  }

  return (
    <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
      <Stat
        icon={<ClinicIcon className={iconClass} />}
        label='Na clínica agora'
        value={counts.clinica}
        hint={wait == null ? 'sem espera no momento' : `espera média ${wait} min`}
        active={filter === 'clinica'}
        onClick={() => select('clinica')}
      />
      <Stat
        icon={<CalendarIcon className={iconClass} />}
        label='Ainda vão chegar'
        value={counts.agendados}
        hint='agendados para hoje'
        active={filter === 'agendados'}
        onClick={() => select('agendados')}
      />
      <Stat
        icon={<CheckIcon className={iconClass} />}
        label='Atendidos'
        value={
          <span>
            {counts.atendidos}
            <span className='text-2xl font-medium opacity-50'> / {counts.todos}</span>
          </span>
        }
        hint={counts.faltas ? `${counts.faltas} não aguardou` : 'nenhuma desistência'}
        active={filter === 'atendidos'}
        onClick={() => select('atendidos')}
        corner={<Ring percent={percent} light={filter === 'atendidos'} />}
      />
      <Stat
        icon={<TaskIcon className={iconClass} />}
        label='Tarefas da recepção'
        value={openTasks.length}
        hint='retornos, cobranças e recados'
      />
    </div>
  )
}
