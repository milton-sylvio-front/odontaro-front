import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { EmptyData } from '@/components/empty-data/EmptyData'
import { emptyDataContent } from '@/mocks/empty-data'
import { homeContent } from '@/mocks/home'
import { loginContent } from '@/mocks/login'
import { notFoundContent } from '@/mocks/not-found'
import { passwordRecoveryContent } from '@/mocks/password-recovery'
import { registerContent } from '@/mocks/register'
import { HomePage } from '@/modules/home/containers/HomePage'
import { LoginPage } from '@/modules/login/containers/LoginPage'
import { NotFoundPage } from '@/modules/not-found/containers/NotFoundPage'
import { PasswordRecoveryPage } from '@/modules/password-recovery/containers/PasswordRecoveryPage'
import { RegisterPage } from '@/modules/register/containers/RegisterPage'
import { QueryProvider } from '@/providers/QueryProvider'

const meta = {
  title: 'Telas/Públicas',
  parameters: {
    docs: {
      description: {
        component:
          'Vitrine e autenticação: fundo branco. Login e senha ficam em max-w-[420px]; o cadastro, em max-w-[520px]. cream só no bloco de chamada da home (rounded-3xl, raio de marketing). footer só no rodapé. Relatórios é o estado vazio público, não uma tela da casca interna.',
      },
    },
  },
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Inicio: Story = {
  render: () => <HomePage content={homeContent} />,
}

export const Entrar: Story = {
  render: () => (
    <QueryProvider>
      <LoginPage content={loginContent} />
    </QueryProvider>
  ),
}

export const Cadastro: Story = {
  render: () => (
    <QueryProvider>
      <RegisterPage content={registerContent} />
    </QueryProvider>
  ),
}

export const RecuperarSenha: Story = {
  render: () => <PasswordRecoveryPage content={passwordRecoveryContent} />,
}

export const NaoEncontrada: Story = {
  render: () => <NotFoundPage content={notFoundContent} />,
}

export const Relatorios: Story = {
  render: () => (
    <main className='flex min-h-screen items-center justify-center bg-[#f7f9fb]'>
      <EmptyData content={emptyDataContent} />
    </main>
  ),
}
