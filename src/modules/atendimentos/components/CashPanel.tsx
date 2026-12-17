'use client'

import { METHOD_LABEL, formatCents } from '@/modules/atendimentos/lib/atendimentos'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function CashPanel() {
  const { cash } = useAtendimentos()
  if (!cash) return null

  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-4'>
      <div className='flex items-center justify-between'>
        <h2 className='font-semibold'>Caixa de hoje</h2>
        <strong>{formatCents(cash.totalCents)}</strong>
      </div>
      <ul className='mt-3 space-y-1 text-sm text-slate-600'>
        {Object.entries(cash.byMethod).map(([method, value]) => (
          <li key={method} className='flex justify-between'><span>{METHOD_LABEL[method] ?? method}</span><span>{formatCents(value)}</span></li>
        ))}
      </ul>
      <ul className='mt-3 space-y-2 text-sm'>
        {cash.items.map((entry) => (
          <li key={entry.id} className='flex justify-between gap-3'>
            <span className='truncate'>{entry.time} · {entry.patientName}</span>
            <span>{formatCents(entry.amountCents)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
