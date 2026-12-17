'use client'

import { formatCents } from '@/modules/atendimentos/lib/atendimentos'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

function WalletIcon() {
  return (
    <svg viewBox='0 0 24 24' aria-hidden='true' className='h-5 w-5' fill='none' stroke='currentColor' strokeWidth='1.7'>
      <rect x='3' y='6' width='18' height='13' rx='2' />
      <path strokeLinecap='round' d='M3 10h18' />
      <path strokeLinecap='round' d='M16 14.5h.01' />
    </svg>
  )
}

export function CashPanel() {
  const { cash } = useAtendimentos()
  if (!cash) return null

  const cells = [
    { label: 'Dinheiro', cents: cash.byMethod.CASH ?? 0 },
    { label: 'Pix', cents: cash.byMethod.PIX ?? 0 },
    { label: 'Débito', cents: cash.byMethod.DEBIT ?? 0 },
    { label: 'Crédito', cents: (cash.byMethod.CREDIT ?? 0) + (cash.byMethod.CARD ?? 0) },
  ]

  return (
    <section className='rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm'>
      <div className='flex items-start justify-between gap-3'>
        <h2 className='inline-flex items-center gap-2 font-semibold text-ink'>
          <span className='text-slate-500'>
            <WalletIcon />
          </span>
          Caixa de hoje
        </h2>
        <strong className='text-lg font-semibold text-ink'>{formatCents(cash.totalCents)}</strong>
      </div>
      <dl className='mt-4 grid grid-cols-2 gap-3'>
        {cells.map((cell) => (
          <div key={cell.label} className='rounded-2xl bg-slate-50 px-3 py-3'>
            <dt className='text-xs text-slate-500'>{cell.label}</dt>
            <dd className='mt-1 text-sm font-semibold text-ink'>{formatCents(cell.cents)}</dd>
          </div>
        ))}
      </dl>
      {cash.totalCents === 0 ? (
        <p className='mt-4 text-sm leading-relaxed text-slate-500'>
          Nada recebido hoje ainda. Use o botão Receber na fila. Dinheiro é o que tem que estar na gaveta no fim do dia.
        </p>
      ) : (
        <ul className='mt-4 space-y-2 text-sm'>
          {cash.items.map((entry) => (
            <li key={entry.id} className='flex justify-between gap-3 text-slate-600'>
              <span className='truncate'>
                {entry.time} · {entry.patientName}
              </span>
              <span className='font-medium text-ink'>{formatCents(entry.amountCents)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
