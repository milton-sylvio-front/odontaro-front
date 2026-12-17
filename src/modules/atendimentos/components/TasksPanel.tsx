'use client'

import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function TasksPanel() {
  const { desk, openTasks, completeTask } = useAtendimentos()
  if (!desk) return null

  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-4'>
      <h2 className='font-semibold'>Para a recepção fazer</h2>
      {openTasks.length === 0 ? <p className='mt-2 text-sm text-slate-500'>Nenhuma tarefa aberta.</p> : (
        <ul className='mt-3 space-y-3'>
          {openTasks.map((task) => (
            <li key={task.id} className='flex items-start justify-between gap-3 text-sm'>
              <span>
                <strong className='block'>{task.title}</strong>
                <span className='text-slate-500'>{task.patientName}</span>
              </span>
              <button className='rounded-lg border px-2 py-1 text-xs' type='button' onClick={() => completeTask(task.id)}>
                Feito
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
