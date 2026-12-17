'use client'

import { useQuery } from '@tanstack/react-query'
import { useEffect, useId, useState } from 'react'
import { Button } from '@/components/button/Button'
import { clinicFetch } from '@/lib/clinic-api'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

const SERVICES = [
  'Demanda espontânea',
  'Avaliação odontológica',
  'Limpeza e profilaxia',
  'Urgência / Dor',
]

const fieldClass =
  'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'

export function WalkInDialog() {
  const { professionals, setAddOpen, walkInDone } = useAtendimentos()
  const titleId = useId()
  const [query, setQuery] = useState('')
  const [patientId, setPatientId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [professionalId, setProfessionalId] = useState(
    professionals[0]?.id ?? '',
  )
  const [service, setService] = useState(SERVICES[0])
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const search = useQuery({
    queryKey: ['attendance', 'patients', query],
    queryFn: () =>
      clinicFetch<{
        data: Array<{ id: string; name: string; phone: string | null }>
      }>(`/api/attendance/patients?q=${encodeURIComponent(query)}`),
    enabled: query.trim().length >= 2 && !patientId,
  })
  const results = search.data?.data ?? []
  const showNewPatient =
    !patientId &&
    query.trim().length >= 2 &&
    !search.isFetching &&
    results.length === 0

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setAddOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [setAddOpen])

  return (
    <div
      className='fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4'
      role='presentation'
      onClick={() => setAddOpen(false)}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='w-full max-w-lg rounded-2xl bg-white p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.45)]'
        onClick={(event) => event.stopPropagation()}
      >
        <div className='flex items-start justify-between gap-4'>
          <div>
            <h2
              id={titleId}
              className='text-lg font-bold leading-tight text-primary'
            >
              Adicionar à fila
            </h2>
            <p className='mt-1 text-xs leading-5 text-muted'>
              Paciente que chegou sem hora marcada (demanda espontânea).
            </p>
          </div>
          <button
            type='button'
            aria-label='Fechar'
            className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-muted transition-colors hover:border-primary hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
            onClick={() => setAddOpen(false)}
          >
            <svg
              className='h-4 w-4'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.8'
              aria-hidden='true'
            >
              <path d='M18 6 6 18M6 6l12 12' />
            </svg>
          </button>
        </div>

        <form
          className='mt-5 space-y-4'
          onSubmit={(event) => {
            event.preventDefault()
            setError('')
            const complaint = [service, reason.trim()]
              .filter(Boolean)
              .join(' — ')
            void clinicFetch('/api/attendance/walk-in', {
              method: 'POST',
              body: JSON.stringify({
                patientId: patientId || undefined,
                name: patientId ? undefined : name,
                phone: patientId ? undefined : phone,
                professionalId,
                complaint: complaint || undefined,
              }),
            })
              .then(() => walkInDone(name || 'Paciente'))
              .catch((err: unknown) => {
                setError(
                  err instanceof Error
                    ? err.message
                    : 'Não foi possível adicionar.',
                )
              })
          }}
        >
          <div>
            <label
              htmlFor='queue-patient'
              className='mb-1.5 block text-sm font-medium text-ink'
            >
              Paciente
            </label>
            <div className='relative'>
              <span className='pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted'>
                <svg
                  className='h-4 w-4'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1.8'
                  aria-hidden='true'
                >
                  <circle cx='11' cy='11' r='8' />
                  <path d='m21 21-4.3-4.3' />
                </svg>
              </span>
              <input
                id='queue-patient'
                type='text'
                placeholder='Buscar por nome ou telefone'
                autoFocus
                className={`${fieldClass} bg-surface/60 pl-9 focus:bg-white`}
                value={patientId ? name : query}
                onChange={(event) => {
                  setPatientId('')
                  setName('')
                  setQuery(event.target.value)
                }}
              />
              {results.length > 0 ? (
                <ul className='absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.45)]'>
                  {results.map((patient) => (
                    <li key={patient.id}>
                      <button
                        type='button'
                        className='w-full px-3 py-2 text-left text-sm text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                        onClick={() => {
                          setPatientId(patient.id)
                          setName(patient.name)
                          setQuery('')
                        }}
                      >
                        {patient.name}
                        {patient.phone ? (
                          <span className='ml-2 text-xs text-muted'>
                            {patient.phone}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          {showNewPatient ? (
            <div className='grid gap-3 sm:grid-cols-2'>
              <div>
                <label
                  htmlFor='queue-name'
                  className='mb-1.5 block text-sm font-medium text-ink'
                >
                  Nome
                </label>
                <input
                  id='queue-name'
                  className={`${fieldClass} bg-surface/60 focus:bg-white`}
                  placeholder='Nome do paciente'
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>
              <div>
                <label
                  htmlFor='queue-phone'
                  className='mb-1.5 block text-sm font-medium text-ink'
                >
                  Telefone
                </label>
                <input
                  id='queue-phone'
                  className={`${fieldClass} bg-surface/60 focus:bg-white`}
                  placeholder='Com DDD'
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </div>
            </div>
          ) : null}

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div>
              <label
                htmlFor='queue-professional'
                className='mb-1.5 block text-sm font-medium text-ink'
              >
                Profissional
              </label>
              <select
                id='queue-professional'
                className={fieldClass}
                value={professionalId}
                onChange={(event) => setProfessionalId(event.target.value)}
                required
                disabled={professionals.length === 0}
              >
                {professionals.length === 0 ? (
                  <option value=''>Carregando profissionais…</option>
                ) : null}
                {professionals.map((professional) => (
                  <option key={professional.id} value={professional.id}>
                    {professional.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor='queue-service'
                className='mb-1.5 block text-sm font-medium text-ink'
              >
                Serviço
              </label>
              <select
                id='queue-service'
                className={fieldClass}
                value={service}
                onChange={(event) => setService(event.target.value)}
              >
                {SERVICES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor='queue-reason'
              className='mb-1.5 block text-sm font-medium text-ink'
            >
              Motivo da visita (opcional)
            </label>
            <input
              id='queue-reason'
              type='text'
              placeholder='Como o paciente contou na recepção'
              className={`${fieldClass} bg-surface/60 focus:bg-white`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>

          {error ? (
            <p className='text-xs text-red-600' role='alert'>
              {error}
            </p>
          ) : null}

          <div className='flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4'>
            <Button
              type='button'
              variant='secondary'
              size='sm'
              onClick={() => setAddOpen(false)}
            >
              Cancelar
            </Button>
            <Button type='submit' size='sm'>
              <svg
                className='h-4 w-4'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.8'
                aria-hidden='true'
              >
                <path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' />
                <circle cx='9' cy='7' r='4' />
                <path d='M19 8v6M22 11h-6' />
              </svg>
              Colocar na fila
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
