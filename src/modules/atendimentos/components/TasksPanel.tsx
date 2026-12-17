'use client'

import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

function Count({ value }: { value: number }) {
  return (
    <span className='inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-slate-200 px-1.5 text-xs font-semibold text-slate-500'>
      {value}
    </span>
  )
}

export function TasksPanel() {
  const { desk, openTasks, completeTask } = useAtendimentos()
  if (!desk) return null

  return (
    <section className='rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm'>
      <div className='flex items-center justify-between gap-3'>
        <h2 className='font-semibold text-ink'>Para a recepção fazer</h2>
        <Count value={openTasks.length} />
      </div>
      {openTasks.length === 0 ? (
        <p className='mt-4 flex items-start gap-2 text-sm leading-relaxed text-slate-500'>
          <svg viewBox='0 0 24 24' aria-hidden='true' className='mt-0.5 h-4 w-4 shrink-0 text-emerald-600' fill='none' stroke='currentColor' strokeWidth='1.8'>
            <circle cx='12' cy='12' r='8' />
            <path strokeLinecap='round' strokeLinejoin='round' d='m8.5 12.2 2.3 2.3 4.7-5' />
          </svg>
          <span>Tudo em dia. O que o profissional pedir no fim de consulta aparece aqui.</span>
        </p>
      ) : (
        <ul className='mt-4 space-y-3'>
          {openTasks.map((task) => (
            <li key={task.id} className='flex items-start justify-between gap-3 text-sm'>
              <span>
                <strong className='block font-semibold text-ink'>{task.title}</strong>
                <span className='text-slate-500'>{task.patientName}</span>
              </span>
              <button
                className='rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-ink hover:bg-slate-50'
                type='button'
                onClick={() => completeTask(task.id)}
              >
                Feito
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function ExamsPanel() {
  const { desk } = useAtendimentos()
  if (!desk) return null

  return (
    <section className='rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm'>
      <div className='flex items-center justify-between gap-3'>
        <h2 className='inline-flex items-center gap-2 font-semibold text-ink'>
          <svg viewBox='0 0 24 24' aria-hidden='true' className='h-4 w-4 text-slate-500' fill='none' stroke='currentColor' strokeWidth='1.7'>
            <path strokeLinecap='round' d='M9 3.5h6M10 3.5v5.2L6.2 16a3.2 3.2 0 0 0 2.8 4.7h6a3.2 3.2 0 0 0 2.8-4.7L14 8.7V3.5' />
          </svg>
          Exames que chegaram
        </h2>
        <Count value={0} />
      </div>
      <p className='mt-4 text-sm text-slate-500'>Nenhum exame em aberto.</p>
    </section>
  )
}
