'use client'

import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Image from 'next/image'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { clinicFetch } from '@/lib/clinic-api'
import { clearAccessToken, readAccessToken } from '@/modules/auth/session'
import { useActiveSession } from '@/modules/auth/hooks/useActiveSession'
import { useProfileAvatar, type ProfileAvatar } from '@/modules/profile/hooks/useProfileAvatar'

const maxAvatarBytes = 2 * 1024 * 1024
const avatarMimeTypes = ['image/jpeg', 'image/png', 'image/webp']

function CameraIcon() {
  return (
    <svg className='h-4 w-4' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'>
      <path d='M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z' />
      <circle cx='12' cy='13' r='4' />
    </svg>
  )
}

const inputClass =
  'h-10 w-full rounded-lg border border-slate-200 bg-surface/60 px-3 text-sm text-ink transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15'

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

function SectionIcon({ children }: { children: ReactNode }) {
  return (
    <span className='flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-primary'>
      {children}
    </span>
  )
}

export function ProfilePage() {
  const token = readAccessToken()
  const session = useActiveSession(token)
  const userId = session.data?.userId
  const queryClient = useQueryClient()
  const avatarQuery = useProfileAvatar(userId)
  const profileQuery = useQuery({
    queryKey: ['users', userId],
    queryFn: () => {
      if (!userId) throw new Error('Sessão inválida.')
      return clinicFetch<{ data: ApiUser }>(`/api/users/${userId}`)
    },
    enabled: Boolean(userId),
    retry: false,
  })
  const updateProfile = useMutation({
    mutationFn: (profile: UserProfileUpdate) => {
      if (!userId) throw new Error('Sessão inválida.')
      return clinicFetch<{ data: ApiUser }>(`/api/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(profile),
      })
    },
    onSuccess: async (result) => {
      queryClient.setQueryData(['users', userId], result)
      await queryClient.invalidateQueries({ queryKey: ['auth', 'session', token] })
    },
  })
  const uploadAvatar = useMutation({
    mutationFn: (file: File) => {
      if (!userId) throw new Error('Sessão inválida.')
      if (!avatarMimeTypes.includes(file.type)) {
        throw new Error('Selecione uma imagem JPEG, PNG ou WebP.')
      }
      if (file.size === 0 || file.size > maxAvatarBytes) {
        throw new Error('A foto deve ter entre 1 byte e 2 MB.')
      }
      return clinicFetch<{ data: ProfileAvatar }>(`/api/users/${userId}/avatar`, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      })
    },
    onSuccess: (result) => {
      queryClient.setQueryData(['user-avatar', userId], result.data)
    },
  })

  if (session.isPending || (userId && profileQuery.isPending)) {
    return (
      <div className='mx-auto max-w-5xl space-y-5' aria-label='Carregando perfil'>
        <div className='h-48 animate-pulse rounded-2xl bg-white' />
        <div className='h-96 animate-pulse rounded-2xl bg-white' />
      </div>
    )
  }

  if (session.isError || profileQuery.isError || !profileQuery.data?.data) {
    const message = session.error?.message ?? profileQuery.error?.message ?? 'Não foi possível carregar os dados do perfil.'
    return (
      <div role='alert' className='rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700'>
        <p>{message}</p>
        <button
          type='button'
          onClick={() => {
            if (session.isError) {
              void session.refetch()
            } else {
              void profileQuery.refetch()
            }
          }}
          className='mt-3 rounded-lg border border-red-300 px-3 py-2 font-semibold hover:bg-red-50'
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <ProfileForm
      key={profileQuery.data.data.id}
      user={profileQuery.data.data}
      isSaving={updateProfile.isPending}
      saved={updateProfile.isSuccess}
      saveError={updateProfile.error?.message}
      onSave={(profile) => updateProfile.mutate(profile)}
      onEdit={() => updateProfile.reset()}
      avatarSrc={
        avatarQuery.data
          ? `data:${avatarQuery.data.mimeType};base64,${avatarQuery.data.base64}`
          : null
      }
      avatarError={uploadAvatar.error?.message ?? avatarQuery.error?.message}
      isUploadingAvatar={uploadAvatar.isPending}
      onAvatarUpload={(file) => uploadAvatar.mutate(file)}
    />
  )
}

type ApiUser = {
  id: string
  name: string
  fullName: string | null
  clinicName: string | null
  email: string
  role: 'OWNER' | 'ADMIN' | 'DENTIST' | 'RECEPTION'
  cro: string | null
  specialty: string | null
  roomName: string | null
  defaultSlotMinutes: number | null
  bio: string | null
}

type UserProfileUpdate = {
  fullName: string
  cro: string | null
  specialty: string | null
  roomName: string | null
  defaultSlotMinutes: number
  bio: string | null
}

type ProfileFormProps = {
  user: ApiUser
  isSaving: boolean
  saved: boolean
  saveError?: string
  onSave: (profile: UserProfileUpdate) => void
  onEdit: () => void
  avatarSrc: string | null
  avatarError?: string
  isUploadingAvatar: boolean
  onAvatarUpload: (file: File) => void
}

const roleLabels: Record<ApiUser['role'], string> = {
  OWNER: 'Proprietário',
  ADMIN: 'Administrador',
  DENTIST: 'Dentista',
  RECEPTION: 'Recepção',
}

function initialsFor(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase() ?? '')
    .join('')
}

function ProfileForm({
  user,
  isSaving,
  saved,
  saveError,
  onSave,
  onEdit,
  avatarSrc,
  avatarError,
  isUploadingAvatar,
  onAvatarUpload,
}: ProfileFormProps) {
  const [name, setName] = useState(user.fullName ?? user.name)
  const [specialty, setSpecialty] = useState(user.specialty ?? '')
  const [cro, setCro] = useState(user.cro ?? '')
  const [room, setRoom] = useState(user.roomName ?? '')
  const [duration, setDuration] = useState(user.defaultSlotMinutes ?? 30)
  const [bio, setBio] = useState(user.bio ?? '')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const avatarInputRef = useRef<HTMLInputElement>(null)

  function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      fullName: name.trim(),
      cro: cro.trim() || null,
      specialty: specialty.trim() || null,
      roomName: room.trim() || null,
      defaultSlotMinutes: duration,
      bio: bio.trim() || null,
    })
  }

  return (
    <form onSubmit={saveChanges} className='mx-auto max-w-5xl space-y-5'>
      <section className='space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_10px_30px_-24px_rgba(15,23,42,0.45)] sm:p-8'>
        <div className='flex flex-col items-center'>
          <div className='relative'>
            {avatarSrc ? (
              <Image
                src={avatarSrc}
                alt={`Foto de perfil de ${name}`}
                width={96}
                height={96}
                unoptimized
                className='h-24 w-24 rounded-full border-4 border-surface object-cover shadow-sm'
              />
            ) : (
              <span aria-label={`Iniciais de ${name}`} className='flex h-24 w-24 items-center justify-center rounded-full border-4 border-surface bg-primary text-2xl font-bold text-white shadow-sm'>
                {initialsFor(name)}
              </span>
            )}
            <input
              ref={avatarInputRef}
              type='file'
              accept='image/jpeg,image/png,image/webp'
              className='sr-only'
              aria-label='Selecionar nova foto de perfil'
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onAvatarUpload(file)
                event.target.value = ''
              }}
            />
            <button
              type='button'
              aria-label={avatarSrc ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
              disabled={isUploadingAvatar}
              onClick={() => avatarInputRef.current?.click()}
              className='absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-secondary hover:bg-primary/90 focus:outline-2 focus:outline-offset-2 focus:outline-primary disabled:cursor-wait disabled:opacity-60'
            >
              {isUploadingAvatar ? (
                <span aria-hidden='true' className='h-3.5 w-3.5 animate-spin rounded-full border-2 border-secondary border-t-transparent' />
              ) : (
                <CameraIcon />
              )}
            </button>
          </div>
          {avatarError ? <p role='alert' className='mt-2 text-xs text-red-700'>{avatarError}</p> : null}
          <div className='mt-4 space-y-1'>
            <p className='text-[11px] font-semibold uppercase tracking-widest text-muted'>Meu perfil</p>
            <h1 className='text-2xl font-bold tracking-tight text-primary'>{name}</h1>
            <p className='text-xs text-muted sm:text-sm'>
              {[specialty, user.clinicName ?? 'Odontaro Clínica'].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className='mt-3 flex items-center justify-center gap-2'>
            <span className='rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink'>{roleLabels[user.role]}</span>
            {user.cro ? <span className='rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary'>{user.cro}</span> : null}
          </div>
          <p className='mt-4 rounded-full bg-surface px-4 py-1.5 text-xs text-muted'>
            Seus dados profissionais são sincronizados com o cadastro da clínica.
          </p>
        </div>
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
                <input id='profile-name' required maxLength={160} value={name} onChange={(event) => { onEdit(); setName(event.target.value) }} className={inputClass} />
              </div>
              <div>
                <label htmlFor='profile-email' className='mb-1.5 block text-sm font-medium text-ink'>E-mail de acesso</label>
                <input id='profile-email' type='email' value={user.email} readOnly className='h-10 w-full rounded-lg border border-slate-200 bg-surface px-3 text-sm text-muted focus:outline-none focus:ring-2 focus:ring-primary/15' />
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
                <input id='clinic-specialty' maxLength={120} value={specialty} onChange={(event) => { onEdit(); setSpecialty(event.target.value) }} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-cro' className='mb-1.5 block text-sm font-medium text-ink'>Registro (CRO)</label>
                <input id='clinic-cro' maxLength={40} value={cro} onChange={(event) => { onEdit(); setCro(event.target.value) }} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-room' className='mb-1.5 block text-sm font-medium text-ink'>Sala</label>
                <input id='clinic-room' maxLength={80} value={room} onChange={(event) => { onEdit(); setRoom(event.target.value) }} className={inputClass} />
              </div>
              <div>
                <label htmlFor='clinic-duration' className='mb-1.5 block text-sm font-medium text-ink'>Tempo de cada consulta</label>
                <select id='clinic-duration' value={duration} onChange={(event) => { onEdit(); setDuration(Number(event.target.value)) }} className='h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15'>
                  {!([30, 45, 60] as number[]).includes(duration) ? <option value={duration}>{duration} minutos</option> : null}
                  <option value={30}>30 minutos</option>
                  <option value={45}>45 minutos</option>
                  <option value={60}>60 minutos</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor='clinic-bio' className='mb-1.5 block text-sm font-medium text-ink'>Apresentação no site</label>
              <textarea id='clinic-bio' rows={3} maxLength={1000} value={bio} onChange={(event) => { onEdit(); setBio(event.target.value) }} className='w-full rounded-lg border border-slate-200 bg-surface/60 p-3 text-sm leading-5 text-ink focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15' />
              <p className='mt-1.5 text-xs tabular-nums text-muted'>{bio.length}/1000 · Fale da sua formação e do que você cuida.</p>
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
              {avatarSrc ? (
                <Image src={avatarSrc} alt='' width={64} height={64} unoptimized className='mx-auto h-16 w-16 rounded-full object-cover' />
              ) : (
                <span aria-hidden='true' className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-white'>
                  {initialsFor(name)}
                </span>
              )}
              <p className='text-sm font-bold text-primary'>{name}</p>
              <p className='text-xs text-muted'>{specialty}</p>
              {cro ? <p className='text-xs text-muted'>{cro}</p> : null}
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
        <button type='submit' disabled={isSaving} className='h-10 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary/90 focus:outline-2 focus:outline-offset-2 focus:outline-primary disabled:cursor-not-allowed disabled:opacity-60'>
          {isSaving ? 'Salvando...' : saved ? 'Alterações salvas' : 'Salvar alterações'}
        </button>
      </div>
      {saveError ? (
        <p role='alert' className='text-center text-sm text-red-700'>{saveError}</p>
      ) : null}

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
            Sair desta sessão
          </button>
          <p className='inline-flex items-center gap-1.5 text-xs text-muted'>
            <ShieldIcon />
            <span>Tudo o que você faz fica registrado com seu nome.</span>
          </p>
        </div>
      </section>
    </form>
  )
}
