'use client'

import Link from 'next/link'
import { STATUS_LABEL, formatCents, waitLabel } from '@/modules/atendimentos/lib/atendimentos'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'
import type { AttendanceFilter } from '@/modules/atendimentos/types/atendimentos'

const tabs: Array<[AttendanceFilter, string]> = [
  ['clinica', 'Na clínica'],
  ['agendados', 'Agendados'],
  ['atendidos', 'Atendidos'],
  ['todos', 'Todos'],
]

export function AttendanceQueue() {
  const { filter, setFilter, counts, loading, visible, now, desk, clinical, pending, arrive, miss, call, startOrFinish, setPayFor } = useAtendimentos()
  const tabCount: Record<AttendanceFilter, number> = {
    clinica: counts.clinica,
    agendados: counts.agendados,
    atendidos: counts.atendidos + counts.faltas,
    todos: counts.todos,
  }

  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-4'>
      <div className='mb-3 flex flex-wrap gap-2' role='tablist'>
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type='button'
            role='tab'
            aria-selected={filter === key}
            className={`rounded-full px-3 py-1 text-sm ${filter === key ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'}`}
            onClick={() => setFilter(key)}
          >
            {label} {tabCount[key]}
          </button>
        ))}
      </div>

      {loading ? <p className='text-sm text-slate-500'>Carregando a fila…</p> : null}
      {!loading && visible.length === 0 ? (
        <p className='text-sm text-slate-500'>
          {filter === 'clinica' ? 'Ninguém esperando agora. Marque “Chegou” em quem já tem hora.' : 'Nada por aqui neste filtro.'}
        </p>
      ) : (
        <ol className='divide-y divide-slate-100'>
          {visible.map((item) => {
            const due = Math.max(0, item.priceCents - item.paidCents)
            const waiting = item.status === 'waiting' || item.status === 'called'
            return (
              <li key={item.id} className='grid gap-3 py-3 md:grid-cols-[72px_minmax(0,1fr)_auto] md:items-center'>
                <div>
                  <p className='font-mono text-sm font-semibold'>{item.walkIn ? '—' : item.time}</p>
                  <p className='text-xs text-slate-500'>{item.walkIn ? 'sem hora' : 'agendado'}</p>
                </div>
                <div className='min-w-0'>
                  <Link className='font-medium text-slate-900' href={`/pacientes/${item.patient.id}`}>{item.patient.name}</Link>
                  <p className='truncate text-sm text-slate-500'>{item.service} · {item.professional.name}</p>
                  <p className='text-xs text-slate-500'>
                    {STATUS_LABEL[item.status]}
                    {waiting && item.arrivedAt ? ` · há ${waitLabel(item.arrivedAt, now)}` : ''}
                    {item.calledRoom ? ` · ${item.calledRoom}` : ''}
                  </p>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {desk && waiting && (
                    <button className='rounded-lg border px-2 py-1 text-xs' type='button' disabled={pending} onClick={() => miss(item)}>
                      Não aguardou
                    </button>
                  )}
                  {desk && (item.status === 'scheduled' || item.status === 'confirmed') && (
                    <button className='rounded-lg border px-2 py-1 text-xs' type='button' disabled={pending} onClick={() => arrive(item)}>
                      Chegou
                    </button>
                  )}
                  {clinical && waiting && (
                    <button className='rounded-lg border px-2 py-1 text-xs' type='button' disabled={pending} onClick={() => call(item)}>
                      {item.status === 'called' ? 'Rechamar' : 'Chamar'}
                    </button>
                  )}
                  {clinical && (waiting || item.status === 'in_progress') && (
                    <button className='rounded-lg bg-slate-900 px-2 py-1 text-xs text-white' type='button' disabled={pending} onClick={() => startOrFinish(item)}>
                      {item.status === 'in_progress' ? 'Finalizar' : 'Atender'}
                    </button>
                  )}
                  {desk && due > 0 && item.status !== 'no_show' && (
                    <button className='rounded-lg border px-2 py-1 text-xs' type='button' onClick={() => setPayFor(item)}>
                      Receber {formatCents(due)}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
