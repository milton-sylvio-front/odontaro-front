'use client'

import { useOptionalAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

function TvIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
      className='h-4 w-4'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
    >
      <rect x='3' y='5' width='18' height='12' rx='2' />
      <path strokeLinecap='round' d='M8 20.5h8M12 17v3.5' />
    </svg>
  )
}

function AddIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
      className='h-4 w-4'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
    >
      <circle cx='9' cy='8' r='2.4' />
      <path
        strokeLinecap='round'
        d='M4.5 17.5c.5-2.4 2.2-3.6 4.5-3.6s4 1.2 4.5 3.6'
      />
      <path strokeLinecap='round' d='M17 8.5v5M14.5 11h5' />
    </svg>
  )
}

export function AttendanceHeading({
  title,
  description,
}: {
  title: string
  description: string
}) {
  const board = useOptionalAtendimentos()
  const subtitle = board?.hasBoard
    ? `${board.dateLabel} · a fila inteira, do jeito que cada equipe vê.`
    : board?.loading
      ? 'Carregando o dia…'
      : description

  return (
    <>
      <h1 className='truncate text-xl font-bold tracking-tight text-ink sm:text-[1.65rem]'>
        {title}
      </h1>
      <p className='mt-0.5 text-sm text-slate-500'>{subtitle}</p>
    </>
  )
}

export function AttendanceToolbar() {
  const board = useOptionalAtendimentos()
  if (!board) return null

  const { mine, setMine, intakeOn, setIntakeOn, openTv, setAddOpen } = board
  const segment =
    'inline-flex h-8 items-center rounded-lg px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

  return (
    <div className='flex flex-wrap items-center justify-end gap-2 sm:gap-3'>
      <button
        type='button'
        role='switch'
        aria-checked={intakeOn}
        className='inline-flex h-10 items-center gap-2 text-sm font-medium leading-none text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        onClick={() => setIntakeOn(!intakeOn)}
      >
        <span
          className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${intakeOn ? 'bg-primary' : 'bg-slate-300'}`}
        >
          <span
            className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${intakeOn ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </span>
        Escuta inicial
      </button>

      <div
        role='group'
        aria-label='Recorte da fila'
        className='inline-flex h-10 items-center rounded-xl bg-slate-200/70 p-1'
      >
        <button
          type='button'
          aria-pressed={mine}
          className={`${segment} ${mine ? 'bg-white font-semibold text-ink shadow-sm' : 'font-medium text-slate-500'}`}
          onClick={() => setMine(true)}
        >
          Minha fila
        </button>
        <button
          type='button'
          aria-pressed={!mine}
          className={`${segment} ${!mine ? 'bg-white font-semibold text-ink shadow-sm' : 'font-medium text-slate-500'}`}
          onClick={() => setMine(false)}
        >
          Todos
        </button>
      </div>

      <button
        type='button'
        className='inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-ink shadow-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        onClick={openTv}
      >
        <TvIcon />
        TV
      </button>

      <button
        type='button'
        className='inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#003840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        onClick={() => setAddOpen(true)}
      >
        <AddIcon />
        Adicionar à fila
      </button>
    </div>
  )
}
