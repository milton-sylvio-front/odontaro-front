'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { clearAccessToken } from '@/modules/auth/session'

const inputClass =
  'h-10 w-full rounded-lg border border-slate-200 bg-surface/60 px-3 text-sm text-ink transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15'

function CameraIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <path d='M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z' />
      <circle cx='12' cy='13' r='4' />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <circle cx='12' cy='8' r='4' />
      <path d='M4 20a8 8 0 0 1 16 0' />
    </svg>
  )
}

function ToothIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <path d='M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3' />
      <path d='M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4' />
      <circle cx='20' cy='10' r='2' />
    </svg>
  )
}

function MonitorIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <rect x='2' y='4' width='20' height='14' rx='2' />
      <path d='M8 21h8M12 18v3' />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
      <path d='m9 12 2 2 4-4' />
    </svg>
  )
}

function SectionIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-primary'>
      {children}
    </span>
  )
}

export function ProfilePage() {
  const [name, setName] = useState('Dra. Joana Silva')
  const [specialty, setSpecialty] = useState('Ortodontia & Reabilitação Oral')
  const [cro, setCro] = useState('CRO-SP 98.412')
  const [room, setRoom] = useState('Consultório 01')
  const [duration, setDuration] = useState('30 minutos')
  const [bio, setBio] = useState(
    'Formada pela USP com especialização em Ortodontia e Reabilitação Oral. Foco em alinhamento estético e atendimento humanizado.',
  )
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [saved, setSaved] = useState(false)

  return (
    <div className='mx-auto max-w-5xl space-y-5'>
      <section className='space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)] sm:p-8'>
        <div className='flex flex-col items-center'>
          <div className='relative inline-block'>
            <Image src='/assets/helena-vilar-profile.jpg' alt={`Foto de perfil da ${name}`} width={96} height={96} priority
              className='h-24 w-24 rounded-full border-4 border-surface object-cover shadow-sm' />
            <button type='button' aria-label='Alterar foto de perfil'
              className='absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-secondary hover:bg-primary/90 focus:outline-2 focus:outline-offset-2 focus:outline-primary'>
              <CameraIcon />
            </button>
          </div>
          <div className='mt-4 space-y-1'>
            <p className='text-[11px] font-semibold uppercase tracking-widest text-muted'>Meu perfil</p>
            <h1 className='text-2xl font-bold tracking-tight text-primary'>{name}</h1>
            <p className='text-xs text-muted sm:text-sm'>{specialty} · Odontaro Clínica · na equipe desde dezembro de 2026</p>
          </div>
          <div className='mt-3 flex items-center justify-center gap-2'>
            <span className='rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink'>Gestão</span>
            <span className='rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary'>Consultório</span>
          </div>
          <p className='mt-4 inline-flex items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-xs text-muted'>
            <CameraIcon />
            <span>Sua foto aparece no menu, no site da clínica, no agendamento online e na confirmação enviada ao paciente.</span>
          </p>
        </div>
        <dl className='grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3'>
          {[
            ['Consultas hoje', '6'],
            ['Atendidos em 30 dias', '12'],
            ['Pacientes que você já atendeu', '5'],
          ].map(([label, value]) => (
            <div key={label} className='flex flex-col items-center gap-1.5 rounded-xl border border-slate-200/60 bg-surface/80 p-4'>
              <span className='flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-primary'>•</span>
              <dt className='text-xs text-muted'>{label}</dt>
              <dd className='text-2xl font-bold tabular-nums text-ink'>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className='grid grid-cols-1 items-start gap-5 lg:grid-cols-12'>
        <div className='space-y-5 lg:col-span-7'>
          <div className='space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
            <div className='flex flex-col items-center gap-1.5 text-center'>
              <SectionIcon><UserIcon /></SectionIcon>
              <h2 className='text-base font-semibold text-ink'>Seus dados</h2>
              <p className='text-xs text-muted'>Como a equipe vê você no sistema.</p>
            </div>
            <div className='space-y-3 pt-1'>
              <div>
                <label htmlFor='profile-name' className='mb-1.5 block text-sm font-medium text-ink'>Nome completo</label>
                <input id='profile-name' value={name} onChange={(event) => setName(event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor='profile-email' className='mb-1.5 block text-sm font-medium text-ink'>E-mail de acesso</label>
                <input id='profile-email' type='email' value='admin@odontaro.com.br' readOnly className='h-10 w-full rounded-lg border border-slate-200 bg-surface px-3 text-sm text-muted focus:outline-none focus:ring-2 focus:ring-primary/15' />
                <p className='mt-1.5 text-xs text-muted'>Para trocar o e-mail, fale com quem cuida da gestão.</p>
              </div>
            </div>
          </div>

          <div className='space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
            <div className='flex flex-col items-center gap-1.5 text-center'>
              <SectionIcon><ToothIcon /></SectionIcon>
              <h2 className='text-base font-semibold text-ink'>Meu consultório</h2>
              <p className='text-xs text-muted'>Sai na agenda, na TV da recepção, nas receitas e no site.</p>
            </div>
            <div className='grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2'>
              <div>
                <label htmlFor='clinic-specialty' className='mb-1.5 block text-sm font-medium text-ink'>Especialidade</label>
                <input id='clinic-specialty' value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-cro' className='mb-1.5 block text-sm font-medium text-ink'>Registro (CRO)</label>
                <input id='clinic-cro' value={cro} onChange={(event) => setCro(event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-room' className='mb-1.5 block text-sm font-medium text-ink'>Sala</label>
                <input id='clinic-room' value={room} onChange={(event) => setRoom(event.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-duration' className='mb-1.5 block text-sm font-medium text-ink'>Tempo de cada consulta</label>
                <select id='clinic-duration' value={duration} onChange={(event) => setDuration(event.target.value)} className='h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'>
                  <option>30 minutos</option>
                  <option>45 minutos</option>
                  <option>60 minutos</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor='clinic-bio' className='mb-1.5 block text-sm font-medium text-ink'>Apresentação no site</label>
              <textarea id='clinic-bio' rows={3} value={bio} onChange={(event) => setBio(event.target.value)} className='w-full rounded-lg border border-slate-200 bg-surface/60 p-3 text-sm leading-5 text-ink focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15' />
              <p className='mt-1.5 text-xs tabular-nums text-muted'>{bio.length}/600 · Fale da sua formação e do que você cuida.</p>
            </div>
          </div>
        </div>

        <div className='space-y-5 lg:col-span-5'>
          <div className='space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
            <div className='flex flex-col items-center gap-1.5 text-center'>
              <SectionIcon><MonitorIcon /></SectionIcon>
              <h2 className='text-base font-semibold text-ink'>Como você aparece no site</h2>
              <p className='text-xs text-muted'>Prévia do cartão na página da clínica.</p>
            </div>
            <div className='space-y-2.5 rounded-xl bg-surface p-5 text-center'>
              <Image src='/assets/helena-vilar-profile.jpg' alt='' width={64} height={64} className='mx-auto h-16 w-16 rounded-full object-cover' />
              <p className='text-sm font-bold text-primary'>{name}</p>
              <p className='text-xs text-muted'>{specialty}</p>
              <p className='text-xs text-muted'>{cro}</p>
              <p className='text-xs text-muted'>{room}</p>
            </div>
          </div>
          <div className='space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
            <div className='flex flex-col items-center gap-1.5 text-center'>
              <SectionIcon><span aria-hidden='true'>↗</span></SectionIcon>
              <h2 className='text-base font-semibold text-ink'>Atalhos do seu dia</h2>
              <p className='text-xs text-muted'>O que você mais abre.</p>
            </div>
            <div className='space-y-2.5'>
              <Link href='/painel' className='flex items-center gap-3 rounded-xl border border-transparent bg-surface px-4 py-3 hover:border-slate-200'>
                <span className='text-sm font-semibold text-ink'>Painel</span>
                <span className='text-xs text-muted'>Caixa e indicadores</span>
              </Link>
              <Link href='/site' className='flex items-center gap-3 rounded-xl border border-transparent bg-surface px-4 py-3 hover:border-slate-200'>
                <span className='text-sm font-semibold text-ink'>Site e fotos</span>
                <span className='text-xs text-muted'>Logo, capa e equipe</span>
              </Link>
              <Link href='/integracoes' className='flex items-center gap-3 rounded-xl border border-transparent bg-surface px-4 py-3 hover:border-slate-200'>
                <span className='text-sm font-semibold text-ink'>Configurações</span>
                <span className='text-xs text-muted'>Equipe e acessos</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className='flex justify-center pt-1'>
        <button type='button' onClick={() => setSaved(true)} className='h-10 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-2 focus:outline-offset-2 focus:outline-primary'>
          {saved ? 'Alterações salvas' : 'Salvar alterações'}
        </button>
      </div>

      <section className='grid grid-cols-1 gap-5 md:grid-cols-2'>
        <div className='flex flex-col items-center space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
          <div className='flex flex-col items-center gap-1.5'>
            <SectionIcon><MonitorIcon /></SectionIcon>
            <h2 className='text-base font-semibold text-ink'>Aparência</h2>
            <p className='text-xs text-muted'>Vale só para você, neste aparelho.</p>
          </div>
          <div className='flex items-center justify-center gap-3'>
            <button type='button' aria-pressed={theme === 'light'} onClick={() => setTheme('light')} className={`w-24 rounded-xl p-2.5 ${theme === 'light' ? 'border-2 border-primary bg-surface/50' : 'border border-slate-200 bg-white'}`}>
              <span className='text-xs font-semibold text-primary'>Claro</span>
            </button>
            <button type='button' aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')} className={`w-24 rounded-xl p-2.5 ${theme === 'dark' ? 'border-2 border-primary bg-surface/50' : 'border border-slate-200 bg-white'}`}>
              <span className='text-xs font-medium text-muted'>Escuro</span>
            </button>
          </div>
        </div>
        <div className='flex flex-col items-center justify-between space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)]'>
          <div className='flex flex-col items-center gap-1.5'>
            <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-success'><ShieldIcon /></span>
            <h2 className='text-base font-semibold text-ink'>Segurança</h2>
            <p className='text-xs text-muted'>Esqueceu o Odontaro aberto em outro computador?</p>
          </div>
          <button type='button' onClick={clearAccessToken} className='inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-ink hover:border-primary'>
            Sair de todos os aparelhos
          </button>
          <p className='inline-flex items-center gap-1.5 text-xs text-muted'>
            <ShieldIcon />
            <span>Tudo o que você faz fica registrado com seu nome.</span>
          </p>
        </div>
      </section>
    </div>
  )
}
