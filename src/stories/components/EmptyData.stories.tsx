import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { EmptyData } from '@/components/empty-data/EmptyData'
import { emptyDataContent } from '@/mocks/empty-data'

const meta = {
  title: 'Componentes/Estado vazio',
  component: EmptyData,
  args: {
    content: emptyDataContent,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Listagem sem registros. Marca com pasta e secondary, título em text-lg font-bold text-primary, uma frase em leading-6, botão primário e um link. A dica leva um quadradinho secondary. Não troque por ilustração genérica nem por uma frase sem a próxima ação.',
      },
    },
  },
} satisfies Meta<typeof EmptyData>

export default meta

type Story = StoryObj<typeof meta>

export const Relatorios: Story = {}
