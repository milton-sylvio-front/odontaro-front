import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import {
  Skeleton,
  SkeletonDashboard,
  SkeletonPatientList,
  SkeletonShapes,
  SkeletonText,
} from '@/components/skeleton/Skeleton'

const meta = {
  title: 'Componentes/Skeleton',
  component: Skeleton,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Carregamento com forma conhecida: animate-pulse e bg-slate-100, raios lg, md ou full. A barra base aceita altura e largura. SkeletonText, SkeletonShapes, SkeletonDashboard e SkeletonPatientList montam texto, cartão, quatro KPIs e lista. O cabeçalho da casca, enquanto a rota não resolve, usa barras bg-slate-200. A fila de atendimentos ainda pode manter a frase, porque não tem skeleton próprio. No botão, desabilite e mantenha o rótulo.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

export const Barra: Story = {
  args: { className: 'h-4 w-64', rounded: 'lg' },
}

export const Texto: Story = {
  render: () => (
    <div className='max-w-md'>
      <SkeletonText />
    </div>
  ),
}

export const Formas: Story = {
  render: () => (
    <div className='max-w-sm'>
      <SkeletonShapes />
    </div>
  ),
}

export const Painel: Story = {
  render: () => <SkeletonDashboard />,
}

export const Pacientes: Story = {
  render: () => (
    <div className='max-w-lg'>
      <SkeletonPatientList rows={4} />
    </div>
  ),
}
