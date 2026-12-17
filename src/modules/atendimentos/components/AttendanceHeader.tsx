'use client'

import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function AttendanceHeader() {
  const { clinical, desk, mine, toggleMine, dateLabel, openTv, setAddOpen } = useAtendimentos()

  return (
    <div className='flex flex-wrap items-end justify-between gap-3'>
      <div>
        <h1 className='text-2xl font-semibold text-slate-900'>{clinical && !desk ? 'Minha fila' : 'Atendimentos do dia'}</h1>
        <p className='text-sm text-slate-500'>{dateLabel}</p>
      </div>
      <div className='flex flex-wrap gap-2'>
        {clinical && (
          <button className='rounded-xl border px-3 py-2 text-sm' type='button' onClick={toggleMine}>
            {mine ? 'Ver todos' : 'Minha fila'}
          </button>
        )}
        {desk && (
          <button className='rounded-xl border px-3 py-2 text-sm' type='button' onClick={openTv}>
            TV
          </button>
        )}
        {desk && (
          <button className='rounded-xl bg-primary px-3 py-2 text-sm text-white' type='button' onClick={() => setAddOpen(true)}>
            Adicionar à fila
          </button>
        )}
      </div>
    </div>
  )
}
