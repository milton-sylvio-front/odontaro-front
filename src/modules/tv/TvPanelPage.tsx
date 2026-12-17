'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type SVGProps,
} from 'react'
import { getApiBaseUrl } from '@/lib/api-base-url'
import { readAccessToken } from '@/modules/auth/session'
import './tv-panel.css'

interface TvCallItem {
  id: string
  ticket: string
  displayName: string
  firstName: string
  room: string
  professionalName: string
  serviceTitle: string
  startsAt: string
  status: string
  checkedInAt?: string | null
  calledAt?: string | null
}

interface TvPayload {
  clinic: {
    id: string
    slug: string
    name: string
    specialty: string
    palette?: string
    primaryColor?: string
    tvNotice?: string
  }
  today: string
  serverTime: string
  currentCall: TvCallItem | null
  recentCalls: TvCallItem[]
  waitingQueue: TvCallItem[]
  stats?: {
    waitingCount?: number
    calledToday?: number
    completedToday?: number
    avgWaitMin?: number
  }
}

const CHAVE_SOM = 'smilesync.tv.som'
const CANAL_TV = 'smile-sync-tv'
const ouvintesSom = new Set<() => void>()
let somSalvo = true
let somLido = false

function assinarSom(ouvinte: () => void) {
  ouvintesSom.add(ouvinte)
  return () => {
    ouvintesSom.delete(ouvinte)
  }
}

function lerSomSalvo(): boolean {
  if (!somLido) {
    somLido = true
    try {
      somSalvo = localStorage.getItem(CHAVE_SOM) !== '0'
    } catch {
      somSalvo = true
    }
  }
  return somSalvo
}

function gravarSom(ligado: boolean) {
  somSalvo = ligado
  somLido = true
  try {
    localStorage.setItem(CHAVE_SOM, ligado ? '1' : '0')
  } catch {
    // sem armazenamento
  }
  ouvintesSom.forEach((ouvinte) => ouvinte())
}

function assinarNada() {
  return () => {}
}

function lerChaveDaUrl(): string {
  return new URLSearchParams(window.location.search).get('k') || ''
}

function semChaveNaUrl(): string {
  return ''
}

function somPadrao(): boolean {
  return true
}

function Icon({
  children,
  ...props
}: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      viewBox='0 0 24 24'
      width='16'
      height='16'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      aria-hidden='true'
      {...props}
    >
      {children}
    </svg>
  )
}

function VolumeIcon({ muted }: { muted?: boolean }) {
  return (
    <Icon>
      <path d='M11 5 6 9H3v6h3l5 4V5z' />
      {muted ? (
        <path d='m22 9-6 6M16 9l6 6' />
      ) : (
        <path d='M16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12' />
      )}
    </Icon>
  )
}

function BellIcon({ size = 16 }: { size?: number }) {
  return (
    <Icon width={size} height={size}>
      <path d='M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9' />
      <path d='M10 21a2 2 0 0 0 4 0' />
    </Icon>
  )
}

function playHospitalChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const notes = [587.33, 880.0]
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const start = ctx.currentTime + idx * 0.22
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(0.24, start + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.6)
    })
    window.setTimeout(() => {
      ctx.close().catch(() => {})
    }, 1400)
  } catch {
    // o navegador pode bloquear o áudio
  }
}

function speakAnnouncement(call: TvCallItem): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const text = `Senha ${call.ticket.replace('-', ' ')}. ${call.firstName || call.displayName}, favor comparecer ao ${call.room || 'consultório'}.`
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'pt-BR'
    utter.rate = 0.94
    utter.pitch = 1.0
    const voices = window.speechSynthesis.getVoices()
    const ptVoice = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith('pt'),
    )
    if (ptVoice) utter.voice = ptVoice
    window.speechSynthesis.speak(utter)
  } catch {
    // sem voz neste navegador
  }
}

function formatClock(now: Date): { time: string; date: string } {
  const time = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const date = now.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
  return { time, date }
}

function formatHour(iso?: string | null): string {
  if (!iso) return '--:--'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '--:--'
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
}

const CHAVE_AUSENTE =
  'Esta TV precisa do link com o código. Abra pelo botão TV do painel e copie o endereço para a TV.'

async function fetchTvKey(slug: string | null): Promise<string> {
  const token = readAccessToken()
  if (!token) throw new Error(CHAVE_AUSENTE)
  const query = slug ? `?slug=${encodeURIComponent(slug)}` : ''
  const response = await fetch(
    `${getApiBaseUrl()}/api/reception/tv/chave${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  )
  const body = (await response.json().catch(() => ({}))) as {
    data?: { key?: string }
    error?: unknown
  }
  if (!response.ok || !body.data?.key) {
    throw new Error(CHAVE_AUSENTE)
  }
  return body.data.key
}

async function fetchTv(slug: string | null, key: string): Promise<TvPayload> {
  const path = slug
    ? `/api/public/clinics/${encodeURIComponent(slug)}/tv?k=${encodeURIComponent(key)}`
    : `/api/public/tv-board?k=${encodeURIComponent(key)}`
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    cache: 'no-store',
  })
  const body = (await response.json().catch(() => ({}))) as TvPayload & {
    error?: unknown
  }
  if (!response.ok) {
    const message =
      typeof body.error === 'string'
        ? body.error
        : 'Não foi possível atualizar o painel TV.'
    throw new Error(message)
  }
  return body
}

export function TvPanelPage({ slug }: { slug: string | null }) {
  const [data, setData] = useState<TvPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const soundOn = useSyncExternalStore(assinarSom, lerSomSalvo, somPadrao)
  const [somLiberado, setSomLiberado] = useState(false)
  const [lightMode, setLightMode] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [pulsing, setPulsing] = useState(false)
  const [clock, setClock] = useState({ time: '--:--:--', date: '' })
  const [controlsIdle, setControlsIdle] = useState(false)

  useEffect(() => {
    let timer = window.setTimeout(() => setControlsIdle(true), 5000)
    const wake = () => {
      setControlsIdle(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setControlsIdle(true), 5000)
    }
    window.addEventListener('mousemove', wake)
    window.addEventListener('keydown', wake)
    window.addEventListener('touchstart', wake)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('mousemove', wake)
      window.removeEventListener('keydown', wake)
      window.removeEventListener('touchstart', wake)
    }
  }, [])

  const lastAnnouncedKey = useRef('')
  const soundOnRef = useRef(soundOn)
  useEffect(() => {
    soundOnRef.current = soundOn
  }, [soundOn])

  const chaveDaUrl = useSyncExternalStore(
    assinarNada,
    lerChaveDaUrl,
    semChaveNaUrl,
  )
  const [chaveBuscada, setChaveBuscada] = useState('')
  const tvKey = chaveBuscada || chaveDaUrl

  useEffect(() => {
    if (tvKey) return
    let vivo = true
    fetchTvKey(slug)
      .then((key) => {
        if (!vivo) return
        setChaveBuscada(key)
        const url = new URL(window.location.href)
        url.searchParams.set('k', key)
        window.history.replaceState(null, '', url.toString())
      })
      .catch(() => {
        if (!vivo) return
        setError(CHAVE_AUSENTE)
        setLoading(false)
      })
    return () => {
      vivo = false
    }
  }, [tvKey, slug])

  const triggerCallAudio = useCallback((call: TvCallItem) => {
    setPulsing(true)
    window.setTimeout(() => setPulsing(false), 3200)
    playHospitalChime()
    window.setTimeout(() => speakAnnouncement(call), 450)
  }, [])

  const loadTv = useCallback(async () => {
    try {
      if (!tvKey) return
      const payload = await fetchTv(slug, tvKey)
      setData(payload)
      setError('')
      setLoading(false)

      const current = payload.currentCall
      if (current) {
        const key = `${current.id}:${current.calledAt || current.startsAt}`
        if (lastAnnouncedKey.current && lastAnnouncedKey.current !== key) {
          if (soundOnRef.current) {
            triggerCallAudio(current)
          } else {
            setPulsing(true)
            window.setTimeout(() => setPulsing(false), 2600)
          }
        }
        lastAnnouncedKey.current = key
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível atualizar o painel TV.',
      )
      setLoading(false)
    }
  }, [slug, tvKey, triggerCallAudio])

  useEffect(() => {
    const primeira = window.setTimeout(() => void loadTv(), 0)
    const poll = window.setInterval(() => void loadTv(), 3000)
    let canal: BroadcastChannel | null = null
    try {
      canal = new BroadcastChannel(CANAL_TV)
      canal.onmessage = () => void loadTv()
    } catch {
      canal = null
    }
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') void loadTv()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => {
      window.clearTimeout(primeira)
      window.clearInterval(poll)
      canal?.close()
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [loadTv])

  const persistSound = (on: boolean) => {
    gravarSom(on)
  }

  useEffect(() => {
    if (somLiberado) return
    const liberar = () => {
      setSomLiberado(true)
      try {
        window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''))
      } catch {
        // sem voz
      }
    }
    window.addEventListener('pointerdown', liberar, { once: true })
    window.addEventListener('keydown', liberar, { once: true })
    return () => {
      window.removeEventListener('pointerdown', liberar)
      window.removeEventListener('keydown', liberar)
    }
  }, [somLiberado])

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const onFullscreen = () =>
      setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => document.removeEventListener('fullscreenchange', onFullscreen)
  }, [])

  const handleToggleSound = () => {
    const next = !soundOn
    persistSound(next)
    if (next) {
      if (data?.currentCall) triggerCallAudio(data.currentCall)
      else playHospitalChime()
    }
  }

  const handleTestVoice = () => {
    const sample: TvCallItem = data?.currentCall || {
      id: 'test',
      ticket: 'S-01',
      displayName: 'Paciente Teste',
      firstName: 'Maria',
      room: 'Consultório 01',
      professionalName: 'Equipe Clínica',
      serviceTitle: 'Consulta',
      startsAt: new Date().toISOString(),
      status: 'called',
    }
    persistSound(true)
    triggerCallAudio(sample)
  }

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement)
        await document.documentElement.requestFullscreen()
      else await document.exitFullscreen()
    } catch {
      // o navegador pode recusar a tela cheia
    }
  }

  const current = data?.currentCall || null
  const nextQueue = (data?.waitingQueue || []).slice(0, 6)
  const waitingCount =
    data?.stats?.waitingCount ?? (data?.waitingQueue || []).length
  const brand = /^#[0-9a-f]{6}$/i.test(data?.clinic?.primaryColor || '')
    ? data!.clinic.primaryColor!
    : null
  const brandStyle = brand
    ? ({
        '--tv-destaque': brand,
        '--tv-destaque-texto': '#ffffff',
      } as React.CSSProperties)
    : undefined
  const recentCalls = (data?.recentCalls || []).slice(0, 4)
  const clinicName = data?.clinic?.name || 'Painel de Recepção'
  const initials = clinicName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return (
    <div
      className={`tv-page${lightMode ? ' tv-light' : ''}${controlsIdle ? ' tv-idle' : ''}`}
      style={brandStyle}
    >
      <header className='tv-topbar'>
        <div className='tv-brand'>
          <div className='tv-brand-mark' aria-hidden='true'>
            {initials || 'SS'}
          </div>
          <div>
            <div className='tv-clinic-name'>{clinicName}</div>
            <div className='tv-clinic-sub'>
              <span className='tv-live-dot' aria-hidden='true' />
              <span>
                {data?.clinic?.specialty || 'Painel de Chamada ao Vivo'}
              </span>
            </div>
          </div>
        </div>

        <div className='tv-controls-wrap'>
          <button
            type='button'
            className={`tv-ctrl-btn${soundOn ? ' is-active' : ''}`}
            onClick={handleToggleSound}
          >
            <VolumeIcon muted={!soundOn} />
            <span>{soundOn ? 'Voz ativa' : 'Ativar voz'}</span>
          </button>
          <button
            type='button'
            className='tv-ctrl-btn'
            onClick={handleTestVoice}
          >
            <BellIcon />
            <span>Testar som</span>
          </button>
          <button
            type='button'
            className='tv-ctrl-btn'
            onClick={() => setLightMode((value) => !value)}
            aria-label={lightMode ? 'Usar painel escuro' : 'Usar painel claro'}
          >
            {lightMode ? (
              <Icon>
                <path d='M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z' />
              </Icon>
            ) : (
              <Icon>
                <circle cx='12' cy='12' r='4' />
                <path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' />
              </Icon>
            )}
            <span>{lightMode ? 'Escuro' : 'Claro'}</span>
          </button>
          <button
            type='button'
            className='tv-ctrl-btn'
            onClick={() => void handleToggleFullscreen()}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {isFullscreen ? (
              <Icon>
                <path d='M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3' />
              </Icon>
            ) : (
              <Icon>
                <path d='M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3' />
              </Icon>
            )}
          </button>
          <button
            type='button'
            className='tv-ctrl-btn'
            onClick={() => void loadTv()}
            aria-label='Atualizar agora'
          >
            <Icon>
              <path d='M21 12a9 9 0 0 1-15.5 6.3L3 16' />
              <path d='M3 12a9 9 0 0 1 15.5-6.3L21 8' />
              <path d='M21 3v5h-5M3 21v-5h5' />
            </Icon>
          </button>
          <div className='tv-clock-box'>
            <div className='tv-clock-time'>{clock.time}</div>
            <div className='tv-clock-date'>{clock.date}</div>
          </div>
        </div>
      </header>

      {soundOn && !somLiberado && (
        <button
          type='button'
          className='tv-liberar'
          onClick={() => setSomLiberado(true)}
        >
          <VolumeIcon />
          <strong>Toque aqui para ligar a voz das chamadas</strong>
          <span>
            O navegador só deixa a TV falar depois de um toque. É uma vez por
            abertura.
          </span>
        </button>
      )}

      {error && (
        <div className='tv-notice-bar' role='alert'>
          <BellIcon size={18} />
          <span>{error}</span>
        </div>
      )}

      <main className='tv-main-grid'>
        <section
          className={`tv-hero-stage${pulsing ? ' is-pulsing' : ''}`}
          aria-live='polite'
        >
          <div className='tv-stage-kicker'>
            <span className='tv-stage-label'>
              {current ? 'Chamada atual' : 'Aguardando próxima chamada'}
            </span>
            <span className='tv-stage-time'>
              {current
                ? `Chamado às ${formatHour(current.calledAt || current.startsAt)}`
                : 'Atualização automática'}
            </span>
          </div>

          {loading ? (
            <div className='tv-call-body'>
              <div className='tv-name-giant'>Carregando painel...</div>
            </div>
          ) : current ? (
            <div className='tv-call-body'>
              <div className='tv-ticket-row'>
                <span className='tv-ticket-tag'>SENHA</span>
                <span className='tv-ticket-giant'>{current.ticket}</span>
              </div>
              <h1 className='tv-name-giant'>{current.displayName}</h1>
              <div className='tv-room-strip'>
                <div>
                  <div className='tv-room-kicker'>Dirija-se para</div>
                  <div className='tv-room-name'>
                    {current.room || 'Consultório 01'}
                  </div>
                </div>
                <div className='tv-prof-meta'>
                  <div className='tv-prof-name'>{current.professionalName}</div>
                  <div className='tv-service-name'>{current.serviceTitle}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className='tv-call-body is-waiting'>
              <div className='tv-ticket-row'>
                <span className='tv-ticket-tag'>Recepção</span>
              </div>
              <h1 className='tv-name-giant'>Aguarde, você será chamado aqui</h1>
              <p className='tv-wait-hint'>
                Seu nome e sua senha aparecem nesta tela, com aviso sonoro.
              </p>
            </div>
          )}

          <div className='tv-stage-stats'>
            <div className='tv-stat-item'>
              <span className='tv-stat-val'>{waitingCount}</span>
              <span className='tv-stat-lbl'>Na fila agora</span>
            </div>
            <div className='tv-stat-item'>
              <span className='tv-stat-val'>
                {data?.stats?.calledToday ??
                  recentCalls.length + (current ? 1 : 0)}
              </span>
              <span className='tv-stat-lbl'>Chamados hoje</span>
            </div>
            <div className='tv-stat-item'>
              <span className='tv-stat-val'>
                {data?.stats?.completedToday ?? 0}
              </span>
              <span className='tv-stat-lbl'>Atendidos hoje</span>
            </div>
          </div>
        </section>

        <aside className='tv-side-col'>
          <div className='tv-side-panel'>
            <div className='tv-side-title'>Próximos na fila</div>
            <div className='tv-queue-list'>
              {nextQueue.length === 0 ? (
                <div className='tv-queue-sub'>
                  Nenhum paciente aguardando na recepção agora.
                </div>
              ) : (
                nextQueue.map((item) => (
                  <div key={item.id} className='tv-queue-item'>
                    <span className='tv-queue-ticket'>{item.ticket}</span>
                    <div className='tv-queue-info'>
                      <div className='tv-queue-name'>{item.displayName}</div>
                      <div className='tv-queue-sub'>
                        {item.professionalName} · {item.room || 'Consultório'}
                      </div>
                    </div>
                    <div className='tv-queue-right'>
                      <span className='tv-queue-time'>
                        {formatHour(item.startsAt)}
                      </span>
                      <span className='tv-pill is-waiting'>Aguardando</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className='tv-side-panel'>
            <div className='tv-side-title'>Últimas chamadas</div>
            <div className='tv-queue-list'>
              {recentCalls.length === 0 ? (
                <div className='tv-queue-sub'>
                  Sem chamadas anteriores hoje.
                </div>
              ) : (
                recentCalls.map((item) => (
                  <div key={item.id} className='tv-queue-item'>
                    <span className='tv-queue-ticket'>{item.ticket}</span>
                    <div className='tv-queue-info'>
                      <div className='tv-queue-name'>{item.displayName}</div>
                      <div className='tv-queue-sub'>
                        {item.room || item.professionalName}
                      </div>
                    </div>
                    <div className='tv-queue-right'>
                      <span className='tv-queue-time'>
                        {formatHour(item.calledAt || item.startsAt)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </main>

      <footer className='tv-notice-bar'>
        <BellIcon size={18} />
        <span>
          {data?.clinic?.tvNotice ||
            'Bem-vindo! Acompanhe sua chamada neste painel. Em caso de dúvida, procure a recepção.'}
        </span>
      </footer>
    </div>
  )
}
