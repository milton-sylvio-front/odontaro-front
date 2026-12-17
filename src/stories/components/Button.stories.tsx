import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Button } from '@/components/button/Button'

const meta = {
  title: 'Componentes/Botão',
  component: Button,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Ação compartilhada. primary é o commit, um por grupo, com texto branco. secondary é o par de fundo branco e borda slate-300: o nome é da variante, não da cor. outline é o contorno de 2px em primary. ghost e link são navegação secundária. Tamanhos: sm (h-10), md (py-3), lg (h-12), icon (h-11 w-11). Sem href é button; href interno vira Link; âncora ou URL externa vira a. fullWidth só em coluna estreita. Raio rounded-lg. Na recepção, chamar e pagar continuam pílula local.',
      },
    },
  },
  args: {
    children: 'Salvar',
    variant: 'primary',
    size: 'md',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'link'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'icon'],
    },
  },
} satisfies Meta<typeof Button>

export default meta

type Story = StoryObj<typeof meta>

export const Primario: Story = {}

export const Secundario: Story = {
  args: { variant: 'secondary', children: 'Ver demonstração' },
}

export const Contorno: Story = {
  args: { variant: 'outline', children: 'Voltar' },
}

export const Fantasma: Story = {
  args: { variant: 'ghost', children: 'Cancelar' },
}

export const Link: Story = {
  args: { variant: 'link', children: 'Esqueceu a senha?' },
}

export const Desabilitado: Story = {
  args: { children: 'Aguarde', disabled: true },
}

export const LarguraTotal: Story = {
  args: { children: 'Entrar', fullWidth: true, size: 'lg' },
  decorators: [
    (Story) => (
      <div className='w-80'>
        <Story />
      </div>
    ),
  ],
}

export const RotaInterna: Story = {
  args: { href: '/cadastre-se', children: 'Teste grátis' },
}

export const Ancora: Story = {
  args: { href: '#demonstracao', variant: 'secondary', children: 'Ver demonstração' },
}
