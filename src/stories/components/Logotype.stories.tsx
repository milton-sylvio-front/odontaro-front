import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Logotype } from '@/components/logotype/Logotype'

const meta = {
  title: 'Componentes/Logotipo',
  component: Logotype,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Quadrado rounded-lg com o dente. No claro, fundo primary e dente secondary, nome em primary. O tom inverse deixa o nome em branco, para fundo escuro como o rodapé. No menu a marca inverte de outro jeito: fundo secondary, dente primary e nome branco.',
      },
    },
  },
  args: {
    name: 'Odontaro',
    href: '/',
    tone: 'default',
  },
} satisfies Meta<typeof Logotype>

export default meta

type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

export const Inverso: Story = {
  args: { tone: 'inverse' },
  decorators: [
    (Story) => (
      <div className='rounded-xl bg-footer p-8'>
        <Story />
      </div>
    ),
  ],
}
