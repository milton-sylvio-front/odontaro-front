'use client'

import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { clinicFetch } from '@/lib/clinic-api'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function WalkInDialog() {
  const { professionals, setAddOpen, walkInDone } = useAtendimentos()
  const [query, setQuery] = useState('')
  const [patientId, setPatientId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [professionalId, setProfessionalId] = useState(professionals[0]?.id ?? '')
  const [complaint, setComplaint] = useState('')
  const [error, setError] = useState('')
  const search = useQuery({
    queryKey: ['attendance', 'patients', query],
    queryFn: () => clinicFetch<{ data: Array<{ id: string; name: string; phone: string | null }> }>(`/api/attendance/patients?q=${encodeURIComponent(query)}`),
    enabled: query.trim().length >= 2,
  })

  return (
    <div className='fixed inset-0 z-40 grid place-items-center bg-slate-900/40 p-4' role='dialog' aria-modal='true' onClick={() => setAddOpen(false)}>
      <form
        className='w-full max-w-lg rounded-2xl bg-white p-5'
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          void clinicFetch('/api/attendance/walk-in', {
            method: 'POST',
            body: JSON.stringify({
              patientId: patientId || undefined,
              name: patientId ? undefined : name,
              phone: patientId ? undefined : phone,
              professionalId,
              complaint,
            }),
          }).then(() => walkInDone(name || 'Paciente')).catch((err: unknown) => {
            setError(err instanceof Error ? err.message : 'Não foi possível adicionar.')
          })
        }}
      >
        <h2 className='text-lg font-semibold'>Adicionar à fila</h2>
        <p className='mt-1 text-sm text-slate-500'>Para quem chegou sem horário.</p>
        <input className='mt-4 w-full rounded-xl border px-3 py-2' placeholder='Buscar paciente' value={query} onChange={(event) => setQuery(event.target.value)} />
        <ul className='mt-2 space-y-1'>
          {(search.data?.data ?? []).map((patient) => (
            <li key={patient.id}>
              <button type='button' className={`w-full rounded-lg px-2 py-1 text-left text-sm ${patientId === patient.id ? 'bg-slate-900 text-white' : 'bg-slate-50'}`} onClick={() => { setPatientId(patient.id); setName(patient.name) }}>
                {patient.name}
              </button>
            </li>
          ))}
        </ul>
        {!patientId && (
          <div className='mt-3 grid gap-2'>
            <input className='rounded-xl border px-3 py-2' placeholder='Nome' value={name} onChange={(event) => setName(event.target.value)} required />
            <input className='rounded-xl border px-3 py-2' placeholder='Telefone com DDD' value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </div>
        )}
        <select className='mt-3 w-full rounded-xl border px-3 py-2' value={professionalId} onChange={(event) => setProfessionalId(event.target.value)} aria-label='Profissional' required disabled={professionals.length === 0}>
          {professionals.length === 0 ? <option value=''>Carregando profissionais…</option> : null}
          {professionals.map((professional) => <option key={professional.id} value={professional.id}>{professional.name}</option>)}
        </select>
        <textarea className='mt-3 min-h-20 w-full rounded-xl border px-3 py-2' placeholder='Queixa' value={complaint} onChange={(event) => setComplaint(event.target.value)} />
        {error ? <p className='mt-2 text-sm text-rose-600'>{error}</p> : null}
        <div className='mt-4 flex justify-end gap-2'>
          <button className='rounded-xl border px-3 py-2 text-sm' type='button' onClick={() => setAddOpen(false)}>Cancelar</button>
          <button className='rounded-xl bg-slate-900 px-3 py-2 text-sm text-white' type='submit'>Colocar na fila</button>
        </div>
      </form>
    </div>
  )
}
