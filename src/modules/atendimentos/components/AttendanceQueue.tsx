'use client'

import Link from 'next/link'
import { useState } from 'react'
import { STATUS_LABEL, formatCents, waitLabel } from '@/modules/atendimentos/lib/atendimentos'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'
import type { AttendanceFilter, AttendanceStatus } from '@/modules/atendimentos/types/atendimentos'

const tabs: Array<[AttendanceFilter, string]> = [
  ['clinica', 'Na clínica'],
  ['agendados', 'Agendados'],
  ['atendidos', 'Atendidos'],
  ['todos', 'Todos'],
]

const quiet =
  'inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60'
const solid =
  'inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-[#003840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60'

function EyeIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='1.8'>
      <path strokeLinecap='round' d='M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z' />
      <circle cx='12' cy='12' r='2.4' />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='1.8'>
      <path strokeLinecap='round' strokeLinejoin='round' d='M6 9.2a6 6 0 1 1 12 0c0 4.2 1.4 5.6 2 6.8H4c.6-1.2 2-2.6 2-6.8Z' />
      <path strokeLinecap='round' d='M10 18.2a2 2 0 0 0 4 0' />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-3.5 w-3.5' fill='currentColor'>
      <path d='M8 6.5v11l9-5.5-9-5.5Z' />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-3.5 w-3.5' fill='none' stroke='currentColor' strokeWidth='2.2'>
      <path strokeLinecap='round' strokeLinejoin='round' d='m5 12.5 4.2 4.2L19 7.5' />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-3.5 w-3.5' fill='none' stroke='currentColor' strokeWidth='1.8'>
      <path strokeLinecap='round' strokeLinejoin='round' d='m7 10 5 5 5-5' />
    </svg>
  )
}

function WalletIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-4 w-4' fill='none' stroke='currentColor' strokeWidth='1.8'>
      <rect x='3' y='6.5' width='18' height='12' rx='2' />
      <path strokeLinecap='round' d='M3 10h18' />
      <circle cx='16.5' cy='14' r='0.8' fill='currentColor' />
    </svg>
  )
}

function statusClass(status: AttendanceStatus) {
  if (status === 'waiting' || status === 'called') return 'bg-[#F6E7A2] text-[#6A5810]'
  if (status === 'in_progress') return 'bg-sky-100 text-sky-800'
  if (status === 'completed') return 'bg-emerald-100 text-emerald-800'
  if (status === 'no_show') return 'bg-rose-100 text-rose-700'
  return 'bg-slate-100 text-slate-600'
}

export function AttendanceQueue() {
  const {
    filter,
    setFilter,
    counts,
    loading,
    visible,
    now,
    desk,
    clinical,
    pending,
    intakeOn,
    arrive,
    miss,
    call,
    startOrFinish,
    setPayFor,
  } = useAtendimentos()
  const [listened, setListened] = useState<Record<string, boolean>>({})
  const tabCount: Record<AttendanceFilter, number> = {
    clinica: counts.clinica,
    agendados: counts.agendados,
    atendidos: counts.atendidos + counts.faltas,
    todos: counts.todos,
  }

  return (
    <section className='rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5'>
      <div className='mb-2 flex flex-wrap items-center gap-2' role='tablist'>
        {tabs.map(([key, label]) => {
          const selected = filter === key
          return (
            <button
              key={key}
              type='button'
              role='tab'
              aria-selected={selected}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                selected ? 'bg-slate-100 font-semibold text-ink' : 'font-medium text-slate-500 hover:bg-slate-50'
              }`}
              onClick={() => setFilter(key)}
            >
              {label}
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] ${
                  selected ? 'bg-primary text-white' : 'bg-slate-200/80 text-slate-600'
                }`}
              >
                {tabCount[key]}
              </span>
            </button>
          )
        })}
        {intakeOn ? (
          <span className='ml-auto inline-flex items-center rounded-full border border-emerald-600/40 px-3 py-1 text-xs font-medium text-emerald-700'>
            Escuta inicial ligada
          </span>
        ) : null}
      </div>

      {loading ? (
        <p className='px-1 py-6 text-sm text-slate-500'>Carregando a fila…</p>
      ) : visible.length === 0 ? (
        <p className='px-1 py-8 text-sm text-slate-500'>
          {filter === 'clinica' ? 'Ninguém esperando agora. Marque “Chegou” em quem já tem hora.' : 'Nada por aqui neste filtro.'}
        </p>
      ) : (
        <ol className='divide-y divide-slate-100'>
          {visible.map((item) => {
            const due = Math.max(0, item.priceCents - item.paidCents)
            const waiting = item.status === 'waiting' || item.status === 'called'
            const heard = Boolean(listened[item.id])
            return (
              <li key={item.id} className='grid gap-3 py-4 lg:grid-cols-[4.75rem_minmax(0,1fr)_8.5rem_auto] lg:items-center lg:gap-4'>
                <div>
                  <p className='text-sm font-semibold text-ink'>{item.walkIn ? '—' : item.time}</p>
                  <p className='text-xs text-slate-400'>{item.walkIn ? 'sem hora' : 'agendado'}</p>
                </div>
                <div className='min-w-0'>
                  <Link className='font-semibold text-ink hover:underline' href={`/pacientes/${item.patient.id}`}>
                    {item.patient.name}
                  </Link>
                  <p className='truncate text-sm text-slate-500'>
                    {item.service} · {item.professional.name}
                  </p>
                </div>
                <div className='flex flex-wrap items-center gap-x-3 gap-y-1 lg:flex-col lg:items-start'>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass(item.status)}`}>
                    {STATUS_LABEL[item.status]}
                  </span>
                  {waiting && item.arrivedAt ? (
                    <span className='text-sm font-semibold text-rose-500'>há {waitLabel(item.arrivedAt, now)}</span>
                  ) : null}
                  {item.calledRoom ? <span className='text-xs text-slate-400'>{item.calledRoom}</span> : null}
                </div>
                <div className='flex flex-col items-start gap-2 lg:items-end'>
                  <div className='flex flex-wrap gap-2'>
                    {intakeOn && waiting ? (
                      <button
                        className={quiet}
                        type='button'
                        aria-pressed={heard}
                        onClick={() => setListened((current) => ({ ...current, [item.id]: !current[item.id] }))}
                      >
                        <EyeIcon />
                        Escuta
                        {heard ? <CheckIcon /> : null}
                        <ChevronIcon />
                      </button>
                    ) : null}
                    {clinical && waiting ? (
                      <button className={quiet} type='button' disabled={pending} onClick={() => call(item)}>
                        <BellIcon />
                        {item.status === 'called' ? 'Rechamar' : 'Chamar'}
                      </button>
                    ) : null}
                    {clinical && (waiting || item.status === 'in_progress') ? (
                      <button className={solid} type='button' disabled={pending} onClick={() => startOrFinish(item)}>
                        <PlayIcon />
                        {item.status === 'in_progress' ? 'Finalizar' : 'Atender'}
                      </button>
                    ) : null}
                    {desk && (item.status === 'scheduled' || item.status === 'confirmed') ? (
                      <button className={solid} type='button' disabled={pending} onClick={() => arrive(item)}>
                        Chegou
                      </button>
                    ) : null}
                    {desk && waiting ? (
                      <button className={quiet} type='button' disabled={pending} onClick={() => miss(item)}>
                        Não aguardou
                      </button>
                    ) : null}
                  </div>
                  {desk && due > 0 && item.status !== 'no_show' ? (
                    <button className={quiet} type='button' onClick={() => setPayFor(item)}>
                      <WalletIcon />
                      Receber {formatCents(due)}
                    </button>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
