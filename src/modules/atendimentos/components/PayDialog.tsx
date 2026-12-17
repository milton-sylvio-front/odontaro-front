'use client'

import { useState } from 'react'
import { clinicFetch } from '@/lib/clinic-api'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function PayDialog() {
  const { payFor, setPayFor, payDone } = useAtendimentos()
  const item = payFor
  const due = item ? Math.max(0, item.priceCents - item.paidCents) : 0
  const [amount, setAmount] = useState(String(due))
  const [method, setMethod] = useState('PIX')
  const [pix, setPix] = useState('')
  const [error, setError] = useState('')

  if (!item) return null

  return (
    <div className='fixed inset-0 z-40 grid place-items-center bg-slate-900/40 p-4' role='dialog' aria-modal='true' onClick={() => setPayFor(null)}>
      <form
        className='w-full max-w-md rounded-2xl bg-white p-5'
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          const amountCents = Number(amount)
          void clinicFetch<{ data: { pix: { payload: string } | null } }>('/api/reception/payments', {
            method: 'POST',
            body: JSON.stringify({
              patientId: item.patient.id,
              appointmentId: item.id,
              amountCents,
              method,
              tenderedCents: method === 'CASH' ? amountCents : undefined,
              description: `Consulta · ${item.patient.name}`,
            }),
          }).then((result) => {
            if (result.data.pix?.payload) setPix(result.data.pix.payload)
            else payDone()
          }).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Não foi possível receber.'))
        }}
      >
        <h2 className='text-lg font-semibold'>Receber {item.patient.name}</h2>
        <input className='mt-4 w-full rounded-xl border px-3 py-2' inputMode='numeric' aria-label='Valor em centavos' value={amount} onChange={(event) => setAmount(event.target.value)} />
        <select className='mt-3 w-full rounded-xl border px-3 py-2' value={method} onChange={(event) => setMethod(event.target.value)} aria-label='Forma de pagamento'>
          <option value='PIX'>Pix</option>
          <option value='CASH'>Dinheiro</option>
          <option value='CARD'>Cartão</option>
        </select>
        {error ? <p className='mt-2 text-sm text-rose-600'>{error}</p> : null}
        {pix ? <textarea className='mt-3 min-h-28 w-full rounded-xl border p-3 text-xs' readOnly value={pix} aria-label='Pix copia e cola' /> : null}
        <div className='mt-4 flex justify-end gap-2'>
          <button className='rounded-xl border px-3 py-2 text-sm' type='button' onClick={pix ? payDone : () => setPayFor(null)}>{pix ? 'Concluir' : 'Cancelar'}</button>
          {!pix && <button className='rounded-xl bg-slate-900 px-3 py-2 text-sm text-white' type='submit'>Registrar</button>}
        </div>
      </form>
    </div>
  )
}
