import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const colors = [
  {
    name: 'primary',
    hex: '#004953',
    className: 'bg-primary',
    use: 'Botão primário, título da página, item de foco. Texto branco por cima.',
  },
  {
    name: 'secondary',
    hex: '#F9F07E',
    className: 'bg-secondary',
    use: 'Item ativo, selo do plano, CTA sobre bloco escuro. Texto sempre primary. Não vira texto nem botão padrão no claro.',
  },
  {
    name: 'ink',
    hex: '#06343b',
    className: 'bg-ink',
    use: 'Nome, valor e rótulo de campo.',
  },
  {
    name: 'muted',
    hex: '#5c6b70',
    className: 'bg-muted',
    use: 'Descrição de página e detalhe de linha.',
  },
  {
    name: 'surface',
    hex: '#f4f7f7',
    className: 'bg-surface',
    use: 'Miolo de item: notificação e linha rebaixada. Não é o cartão.',
  },
  {
    name: 'canvas',
    hex: '#f3f5f7',
    className: 'bg-[#f3f5f7]',
    use: 'Chão da casca interna. Ainda sem token no Tailwind.',
  },
  {
    name: 'white',
    hex: '#ffffff',
    className: 'bg-white',
    use: 'Cartão, campo e diálogo.',
  },
  {
    name: 'cream',
    hex: '#fbf6df',
    className: 'bg-cream',
    use: 'Bloco de marketing da home. Não pinta o painel.',
  },
  {
    name: 'footer',
    hex: '#0c2429',
    className: 'bg-footer',
    use: 'Rodapé público, texto white/75. Fora dali, não pinta o produto.',
  },
]

const states = [
  {
    name: 'sucesso',
    hex: '#047857',
    swatch: 'bg-emerald-50',
    ink: 'text-emerald-700',
    use: 'Alert e toast. Também o selo de paciente ativo.',
  },
  {
    name: 'erro',
    hex: '#b91c1c',
    swatch: 'bg-red-50',
    ink: 'text-red-700',
    use: 'Alert e toast. Campo inválido usa text-red-600.',
  },
  {
    name: 'aviso',
    hex: '#b45309',
    swatch: 'bg-amber-50',
    ink: 'text-amber-700',
    use: 'Alert e toast, com faixa esquerda de 4px.',
  },
  {
    name: 'info',
    hex: '#1d4ed8',
    swatch: 'bg-blue-50',
    ink: 'text-blue-700',
    use: 'Alert e toast. Fundo -50, texto -700.',
  },
]

const radii = [
  { name: 'controle', size: '8px', className: 'rounded-lg', use: 'Botão, campo, ícone' },
  { name: 'painel', size: '12px', className: 'rounded-xl', use: 'Nav, alerta, toast, popover' },
  { name: 'cartão', size: '16px', className: 'rounded-2xl', use: 'Cartão e diálogo' },
  { name: 'pílula', size: '999px', className: 'rounded-full', use: 'Avatar, status, recepção' },
]

const shadows = [
  { name: 'cartão', value: '0 10px 30px -24px rgba(15,23,42,0.45)' },
  { name: 'diálogo', value: '0 24px 60px -24px rgba(15,23,42,0.45)' },
  { name: 'toast', value: '0 12px 30px -10px rgba(6,52,59,0.65)' },
  { name: 'popover', value: '0 16px 40px -24px rgba(15,23,42,0.45)' },
]

const steps = [8, 12, 16, 20, 24, 32]

const breakpoints = [
  { name: 'sm', px: 640 },
  { name: 'md', px: 768 },
  { name: 'lg', px: 1024 },
  { name: 'xl', px: 1280 },
]

function Foundations() {
  return (
    <div className='mx-auto max-w-3xl space-y-10 bg-white p-8 text-ink'>
      <section>
        <h2 className='text-lg font-bold text-primary'>Cores</h2>
        <p className='mt-1 text-sm leading-6 text-muted'>
          Classes do tailwind.config.js. Hex solto só quando o token ainda não existe.
          A linha estrutural é slate-200. No menu escuro o texto inativo é white/85;
          no claro o foco é outline-2 outline-offset-2 outline-primary.
        </p>
        <ul className='mt-4 grid gap-3 sm:grid-cols-2'>
          {colors.map((color) => (
            <li
              key={color.name}
              className='flex items-start gap-3 rounded-xl border border-slate-200 p-3'
            >
              <span
                className={`h-12 w-12 shrink-0 rounded-lg border border-black/5 ${color.className}`}
              />
              <span>
                <span className='block text-sm font-semibold text-ink'>{color.name}</span>
                <span className='block text-xs text-muted'>{color.hex}</span>
                <span className='mt-1 block text-xs leading-5 text-muted'>{color.use}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Estados</h2>
        <ul className='mt-4 grid gap-3 sm:grid-cols-2'>
          {states.map((state) => (
            <li
              key={state.name}
              className={`rounded-xl border-l-4 border-current p-3 ${state.swatch} ${state.ink}`}
            >
              <span className='block text-sm font-semibold'>{state.name}</span>
              <span className='block text-xs'>{state.hex}</span>
              <span className='mt-1 block text-xs leading-5'>{state.use}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Tipografia</h2>
        <p className='mt-1 text-sm leading-6 text-muted'>
          Montserrat via --font-montserrat. Pesos 400, 500, 600 e 700. Sem 800, sem segunda família
          e sem mono no painel. tabular-nums entra em coluna de valor, hora ou contador.
        </p>
        <div className='mt-4 space-y-4'>
          <p className='text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400'>
            Sobrelinha · 11px / 600
          </p>
          <p className='text-xs font-medium text-muted'>Meta · 12px</p>
          <p className='text-sm leading-6'>Interface · 14px. Menu, campo, célula e descrição.</p>
          <p className='text-base font-semibold'>Seção · 16px / 600</p>
          <p className='text-lg font-bold text-primary'>Diálogo e estado vazio · 18px / 700</p>
          <p className='text-xl font-bold tracking-tight text-primary sm:text-2xl'>
            Título de página · 20px, 24px a partir de sm
          </p>
          <p className='text-4xl font-bold tracking-tight'>KPI · 28–36px</p>
        </div>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Espaço</h2>
        <p className='mt-1 text-sm leading-6 text-muted'>
          Base de 4px. Página: 16px nas laterais (24px no sm, 32px no lg) e 24px embaixo.
          16px entre blocos, 12px entre campos, 16–24px dentro do cartão.
        </p>
        <ul className='mt-4 space-y-2'>
          {steps.map((step) => (
            <li key={step} className='flex items-center gap-3 text-xs text-muted'>
              <span className='w-8 tabular-nums'>{step}</span>
              <span className='h-2 rounded-full bg-primary' style={{ width: step * 4 }} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Raios</h2>
        <ul className='mt-4 grid gap-3 sm:grid-cols-2'>
          {radii.map((radius) => (
            <li key={radius.name} className='flex items-center gap-3'>
              <span className={`h-14 w-14 shrink-0 border border-slate-200 bg-surface ${radius.className}`} />
              <span>
                <span className='block text-sm font-semibold'>{radius.name}</span>
                <span className='block text-xs text-muted'>
                  {radius.size} · {radius.use}
                </span>
              </span>
            </li>
          ))}
        </ul>
        <p className='mt-3 text-xs leading-5 text-muted'>
          rounded-3xl fica no bloco cream da home. A recepção usa rounded-[22px] nos painéis de fila;
          esse raio não vaza para as outras rotas. Pílula de botão só na recepção.
        </p>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Sombras</h2>
        <p className='mt-1 text-sm leading-6 text-muted'>
          Cartão leva a sombra longa e baixa ou shadow-sm com borda suave. Não as duas fortes juntas.
        </p>
        <ul className='mt-4 grid gap-4 sm:grid-cols-2'>
          {shadows.map((shadow) => (
            <li key={shadow.name} className='rounded-2xl bg-white p-4' style={{ boxShadow: shadow.value }}>
              <span className='block text-sm font-semibold'>{shadow.name}</span>
              <span className='mt-1 block text-xs leading-5 text-muted'>{shadow.value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className='text-lg font-bold text-primary'>Quebras</h2>
        <ul className='mt-4 flex flex-wrap gap-2'>
          {breakpoints.map((item) => (
            <li key={item.name} className='rounded-lg border border-slate-200 px-3 py-2 text-sm'>
              <span className='font-semibold'>{item.name}</span>
              <span className='text-muted'> {item.px}px</span>
            </li>
          ))}
        </ul>
        <p className='mt-3 text-sm leading-6 text-muted'>
          Abaixo de lg o menu vira gaveta e a toolbar desce. Não force grade de 12 colunas.
        </p>
      </section>
    </div>
  )
}

const meta = {
  title: 'Fundamentos/Identidade',
  component: Foundations,
  parameters: {
    docs: {
      description: {
        component:
          'Tokens do DESIGN.md. Cores de marca vêm do tailwind.config.js. Canvas, linha e estados semânticos ainda usam valor solto ou a paleta do Tailwind. A TV não entra nesta escala.',
      },
    },
  },
} satisfies Meta<typeof Foundations>

export default meta

type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
