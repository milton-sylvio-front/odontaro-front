'use client'

import { useState, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { clinicFetch } from '@/lib/clinic-api'

type Envelope<T> = { data: T }

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function cents(value: number) {
  return money.format(value / 100)
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='rounded-2xl border border-slate-200 bg-white p-5'>
      <h2 className='text-lg font-semibold text-slate-900'>{title}</h2>
      <div className='mt-4'>{children}</div>
    </section>
  )
}

function Message({ error, text }: { error?: Error | null; text?: string }) {
  if (error) return <p className='text-sm text-rose-600'>{error.message}</p>
  if (text) return <p className='text-sm text-emerald-700'>{text}</p>
  return null
}

export function ReceptionPage() {
  const client = useQueryClient()
  const queue = useQuery({
    queryKey: ['reception', 'queue'],
    queryFn: () => clinicFetch<Envelope<Array<Record<string, string>>>>('/api/reception/queue'),
  })
  const cash = useQuery({
    queryKey: ['reception', 'cash'],
    queryFn: () => clinicFetch<Envelope<{ totalCents: number; byMethod: Record<string, number> }>>('/api/reception/cash-today'),
  })
  const [patientId, setPatientId] = useState('')
  const [amount, setAmount] = useState('15000')
  const [method, setMethod] = useState('PIX')
  const [pix, setPix] = useState('')
  const [tvMessage, setTvMessage] = useState('')
  const pay = useMutation({
    mutationFn: () =>
      clinicFetch<Envelope<{ pix: { payload: string } | null }>>('/api/reception/payments', {
        method: 'POST',
        body: JSON.stringify({
          patientId,
          amountCents: Number(amount),
          method,
          tenderedCents: method === 'CASH' ? Number(amount) : undefined,
        }),
      }),
    onSuccess: (result) => {
      setPix(result.data.pix?.payload ?? '')
      void client.invalidateQueries({ queryKey: ['reception'] })
    },
  })

  return (
    <div className='grid gap-4 lg:grid-cols-2'>
      <Panel title='Caixa de hoje'>
        {cash.isLoading ? <p>Carregando caixa…</p> : null}
        <Message error={cash.error as Error | null} />
        {cash.data ? (
          <p className='text-2xl font-semibold text-slate-900'>{cents(cash.data.data.totalCents)}</p>
        ) : null}
        <ul className='mt-3 space-y-1 text-sm text-slate-600'>
          {Object.entries(cash.data?.data.byMethod ?? {}).map(([name, value]) => (
            <li key={name}>{name}: {cents(value)}</li>
          ))}
        </ul>
      </Panel>
      <Panel title='Receber'>
        <form
          className='grid gap-3'
          onSubmit={(event) => {
            event.preventDefault()
            pay.mutate()
          }}
        >
          <input className='rounded-xl border px-3 py-2' placeholder='ID do paciente' value={patientId} onChange={(event) => setPatientId(event.target.value)} required />
          <input className='rounded-xl border px-3 py-2' inputMode='numeric' value={amount} onChange={(event) => setAmount(event.target.value)} aria-label='Valor em centavos' />
          <select className='rounded-xl border px-3 py-2' value={method} onChange={(event) => setMethod(event.target.value)} aria-label='Forma de pagamento'>
            <option value='PIX'>Pix</option>
            <option value='CASH'>Dinheiro</option>
            <option value='CARD'>Cartão</option>
          </select>
          <button className='rounded-xl bg-slate-900 px-4 py-2 text-white' type='submit'>Registrar recebimento</button>
          <Message error={pay.error as Error | null} />
          {pix ? <textarea className='min-h-28 rounded-xl border p-3 text-xs' readOnly value={pix} aria-label='Pix copia e cola' /> : null}
        </form>
      </Panel>
      <Panel title='Fila'>
        <div className='mb-3 flex items-center justify-between gap-3'>
          <button
            className='rounded-lg border px-3 py-1 text-sm'
            type='button'
            onClick={() => {
              setTvMessage('')
              void clinicFetch<{ data: { path: string } }>('/api/reception/tv/chave')
                .then((result) => {
                  window.open(result.data.path, '_blank', 'noopener')
                })
                .catch((err: unknown) => {
                  setTvMessage(err instanceof Error ? err.message : 'Não foi possível abrir a TV.')
                })
            }}
          >
            Abrir TV
          </button>
          {tvMessage ? <span className='text-sm text-rose-600'>{tvMessage}</span> : null}
        </div>
        <Message error={queue.error as Error | null} />
        <ul className='space-y-2'>
          {(queue.data?.data ?? []).map((ticket) => (
            <li key={ticket.id} className='flex items-center justify-between gap-3 text-sm'>
              <span>{ticket.patientName} · {ticket.status}</span>
              <button
                className='rounded-lg border px-3 py-1'
                type='button'
                onClick={() => {
                  void clinicFetch(`/api/reception/queue/${ticket.id}/call`, {
                    method: 'POST',
                    body: JSON.stringify({ room: 'Consultório 1' }),
                  }).then(() => {
                    void client.invalidateQueries({ queryKey: ['reception', 'queue'] })
                    try {
                      const canal = new BroadcastChannel('smile-sync-tv')
                      canal.postMessage({ t: 'chamada', id: ticket.id })
                      canal.close()
                    } catch {
                      // navegador sem BroadcastChannel
                    }
                  })
                }}
              >
                Chamar
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

const stageLabel: Record<string, string> = {
  lead: 'Lead',
  evaluation: 'Avaliação',
  active: 'Em tratamento',
  loyal: 'Fiel',
  inactive: 'Inativo',
}

export function CrmPage() {
  const client = useQueryClient()
  const board = useQuery({
    queryKey: ['crm'],
    queryFn: () => clinicFetch<Envelope<Array<{ id: string; name: string; pipelineStage: string; estimatedValueCents: number }>>>('/api/crm/board'),
  })

  return (
    <div className='grid gap-4 md:grid-cols-5'>
      {Object.keys(stageLabel).map((stage) => (
        <Panel key={stage} title={stageLabel[stage]}>
          <ul className='space-y-2'>
            {(board.data?.data ?? []).filter((patient) => patient.pipelineStage === stage).map((patient) => (
              <li key={patient.id} className='rounded-xl bg-slate-50 p-3 text-sm'>
                <p className='font-medium'>{patient.name}</p>
                <p className='text-slate-500'>{cents(patient.estimatedValueCents)}</p>
                <select
                  className='mt-2 w-full rounded-lg border bg-white px-2 py-1'
                  value={patient.pipelineStage}
                  aria-label={`Etapa de ${patient.name}`}
                  onChange={(event) => {
                    void clinicFetch(`/api/crm/patients/${patient.id}/stage`, {
                      method: 'PATCH',
                      body: JSON.stringify({ pipelineStage: event.target.value }),
                    }).then(() => client.invalidateQueries({ queryKey: ['crm'] }))
                  }}
                >
                  {Object.entries(stageLabel).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
      <Message error={board.error as Error | null} />
    </div>
  )
}

export function ReportsPage() {
  const report = useQuery({
    queryKey: ['reports'],
    queryFn: () =>
      clinicFetch<Envelope<{
        appointments: { total: string; completed: string; noShow: string }
        finance: { incomeCents: number; expenseCents: number; balanceCents: number }
        commissions: Array<{ id: string; name: string; payoutCents: number }>
      }>>('/api/reports/month'),
  })
  const data = report.data?.data

  return (
    <div className='grid gap-4 md:grid-cols-3'>
      <Message error={report.error as Error | null} />
      <Panel title='Atendimentos'><p>{data?.appointments.total ?? '…'} no período, {data?.appointments.noShow ?? 0} faltas</p></Panel>
      <Panel title='Resultado'>{data ? <p>{cents(data.finance.balanceCents)} de saldo</p> : <p>Carregando…</p>}</Panel>
      <Panel title='Repasse'>
        <ul className='space-y-1 text-sm'>
          {(data?.commissions ?? []).map((item) => (
            <li key={item.id}>{item.name}: {cents(item.payoutCents)}</li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

export function StudioPage() {
  const studio = useQuery({
    queryKey: ['studio'],
    queryFn: () => clinicFetch<Envelope<Record<string, string | boolean | null>>>('/api/studio'),
  })
  const [slug, setSlug] = useState('')
  const [pixKey, setPixKey] = useState('')
  const save = useMutation({
    mutationFn: () =>
      clinicFetch('/api/studio', {
        method: 'PUT',
        body: JSON.stringify({
          slug: slug || studio.data?.data.slug || null,
          pixKey: pixKey || studio.data?.data.pixKey || null,
          publicBookingEnabled: true,
        }),
      }),
  })
  const current = studio.data?.data

  return (
    <Panel title='Publicar agenda'>
      <p className='mb-3 text-sm text-slate-600'>
        O site público fica em /c/{String(current?.slug || 'endereco')}.
      </p>
      <form
        className='grid max-w-lg gap-3'
        onSubmit={(event) => {
          event.preventDefault()
          save.mutate()
        }}
      >
        <input className='rounded-xl border px-3 py-2' placeholder='endereco-da-clinica' value={slug} onChange={(event) => setSlug(event.target.value)} aria-label='Endereço do site' />
        <input className='rounded-xl border px-3 py-2' placeholder='Chave Pix' value={pixKey} onChange={(event) => setPixKey(event.target.value)} aria-label='Chave Pix' />
        <button className='rounded-xl bg-slate-900 px-4 py-2 text-white' type='submit'>Salvar e publicar</button>
        <Message error={(studio.error ?? save.error) as Error | null} text={save.isSuccess ? 'Site publicado.' : undefined} />
      </form>
    </Panel>
  )
}

export function InboxPage() {
  const client = useQueryClient()
  const inbox = useQuery({
    queryKey: ['conversations'],
    queryFn: () => clinicFetch<Envelope<Array<{ id: string; name: string; phone: string; lastPreview: string }>>>('/api/conversations'),
  })
  const [phone, setPhone] = useState('')
  const [body, setBody] = useState('')
  const create = useMutation({
    mutationFn: () => clinicFetch('/api/conversations', { method: 'POST', body: JSON.stringify({ phone, name: phone }) }),
    onSuccess: () => {
      setPhone('')
      void client.invalidateQueries({ queryKey: ['conversations'] })
    },
  })

  return (
    <div className='grid gap-4 lg:grid-cols-[280px_1fr]'>
      <Panel title='Contatos'>
        <form className='mb-3 flex gap-2' onSubmit={(event) => { event.preventDefault(); create.mutate() }}>
          <input className='min-w-0 flex-1 rounded-xl border px-3 py-2' placeholder='Telefone' value={phone} onChange={(event) => setPhone(event.target.value)} aria-label='Telefone' />
          <button className='rounded-xl border px-3' type='submit'>Abrir</button>
        </form>
        <ul className='space-y-2 text-sm'>
          {(inbox.data?.data ?? []).map((item) => (
            <li key={item.id}>
              <p className='font-medium'>{item.name || item.phone}</p>
              <p className='text-slate-500'>{item.lastPreview}</p>
              <form
                className='mt-2 flex gap-2'
                onSubmit={(event) => {
                  event.preventDefault()
                  void clinicFetch(`/api/conversations/${item.id}/messages`, {
                    method: 'POST',
                    body: JSON.stringify({ body }),
                  }).then(() => {
                    setBody('')
                    void client.invalidateQueries({ queryKey: ['conversations'] })
                  })
                }}
              >
                <input className='min-w-0 flex-1 rounded-lg border px-2 py-1' value={body} onChange={(event) => setBody(event.target.value)} aria-label={`Mensagem para ${item.phone}`} />
                <button className='rounded-lg border px-2' type='submit'>Enviar</button>
              </form>
            </li>
          ))}
        </ul>
        <Message error={(inbox.error ?? create.error) as Error | null} />
      </Panel>
    </div>
  )
}

export function PublicBooking({ slug }: { slug: string }) {
  const clinic = useQuery({
    queryKey: ['public-clinic', slug],
    queryFn: async () => {
      const response = await fetch(`${(await import('@/lib/api-base-url')).getApiBaseUrl()}/api/public/clinics/${slug}`)
      const body = await response.json()
      if (!response.ok) throw new Error(body.error ?? 'Clínica não encontrada.')
      return body as Envelope<{
        name: string
        tagline: string | null
        procedures: Array<{ id: string; name: string; priceCents: number }>
        professionals: Array<{ id: string; name: string }>
      }>
    },
  })
  const [procedureId, setProcedureId] = useState('')
  const [professionalId, setProfessionalId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [startAt, setStartAt] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [result, setResult] = useState('')
  const data = clinic.data?.data

  return (
    <main className='mx-auto flex min-h-screen max-w-3xl flex-col gap-6 bg-[#f7f9fb] px-6 py-12'>
      <div>
        <p className='text-sm text-slate-500'>Agenda da clínica</p>
        <h1 className='text-3xl font-semibold text-slate-900'>{data?.name ?? 'Carregando…'}</h1>
        {data?.tagline ? <p className='mt-2 text-slate-600'>{data.tagline}</p> : null}
      </div>
      <Message error={clinic.error as Error | null} />
      <form
        className='grid gap-3 rounded-2xl bg-white p-5'
        onSubmit={async (event) => {
          event.preventDefault()
          const response = await fetch(`${(await import('@/lib/api-base-url')).getApiBaseUrl()}/api/public/clinics/${slug}/book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, procedureId, professionalId, startAt }),
          })
          const body = await response.json()
          if (!response.ok) {
            setResult(body.error ?? 'Não foi possível agendar.')
            return
          }
          setResult(body.data.pix?.payload ?? 'Consulta marcada. Guarde o comprovante da clínica.')
        }}
      >
        <input className='rounded-xl border px-3 py-2' placeholder='Seu nome' value={name} onChange={(event) => setName(event.target.value)} required />
        <input className='rounded-xl border px-3 py-2' placeholder='Telefone' value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <select className='rounded-xl border px-3 py-2' value={procedureId} onChange={(event) => setProcedureId(event.target.value)} required aria-label='Procedimento'>
          <option value=''>Procedimento</option>
          {(data?.procedures ?? []).map((item) => (
            <option key={item.id} value={item.id}>{item.name} · {cents(item.priceCents)}</option>
          ))}
        </select>
        <select className='rounded-xl border px-3 py-2' value={professionalId} onChange={(event) => setProfessionalId(event.target.value)} required aria-label='Profissional'>
          <option value=''>Profissional</option>
          {(data?.professionals ?? []).map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
        <button
          className='rounded-xl border px-4 py-2'
          type='button'
          onClick={async () => {
            const date = new Date().toISOString().slice(0, 10)
            const response = await fetch(`${(await import('@/lib/api-base-url')).getApiBaseUrl()}/api/public/clinics/${slug}/slots?date=${date}&professionalId=${professionalId}&procedureId=${procedureId}`)
            const body = await response.json()
            setSlots(body.data ?? [])
          }}
        >
          Ver horários de hoje
        </button>
        <select className='rounded-xl border px-3 py-2' value={startAt} onChange={(event) => setStartAt(event.target.value)} required aria-label='Horário'>
          <option value=''>Horário</option>
          {slots.map((slot) => (
            <option key={slot} value={slot}>{new Date(slot).toLocaleString('pt-BR')}</option>
          ))}
        </select>
        <button className='rounded-xl bg-slate-900 px-4 py-2 text-white' type='submit'>Agendar</button>
        {result ? <p className='text-sm text-slate-700'>{result}</p> : null}
      </form>
    </main>
  )
}

export function IntegrationsPage() {
  const client = useQueryClient()
  const keys = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => clinicFetch<Envelope<Array<{ id: string; name: string; keyPrefix: string }>>>('/api/integrations/api-keys'),
  })
  const [name, setName] = useState('n8n')
  const [token, setToken] = useState('')
  const create = useMutation({
    mutationFn: () =>
      clinicFetch<Envelope<{ token: string }>>('/api/integrations/api-keys', {
        method: 'POST',
        body: JSON.stringify({ name, scopes: ['read', 'write'] }),
      }),
    onSuccess: (result) => {
      setToken(result.data.token)
      void client.invalidateQueries({ queryKey: ['api-keys'] })
    },
  })

  return (
    <Panel title='Chaves de API'>
      <p className='mb-3 text-sm text-slate-600'>Use a chave em Authorization Bearer nas rotas /api/v1/patients e /api/v1/appointments.</p>
      <form className='mb-4 flex gap-2' onSubmit={(event) => { event.preventDefault(); create.mutate() }}>
        <input className='rounded-xl border px-3 py-2' value={name} onChange={(event) => setName(event.target.value)} aria-label='Nome da chave' />
        <button className='rounded-xl bg-slate-900 px-4 py-2 text-white' type='submit'>Gerar chave</button>
      </form>
      {token ? <p className='mb-3 break-all rounded-xl bg-amber-50 p-3 text-sm'>Copie agora: {token}</p> : null}
      <ul className='space-y-1 text-sm'>
        {(keys.data?.data ?? []).map((key) => (
          <li key={key.id}>{key.name} · {key.keyPrefix}…</li>
        ))}
      </ul>
      <Message error={(keys.error ?? create.error) as Error | null} />
    </Panel>
  )
}

