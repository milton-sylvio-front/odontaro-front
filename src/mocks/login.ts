import type { LoginContent } from '@/modules/login/types/login'
import { globalContent } from '@/mocks/global'

export const loginContent: LoginContent = {
  brandName: 'Odontaro',
  title: 'Bem-vindo de volta',
  subtitle: 'Insira suas credenciais para acessar sua clínica',
  email: {
    label: 'Endereço de E-mail',
    placeholder: 'doutor.silva@exemplo.com',
  },
  password: {
    label: 'Senha',
    placeholder: '••••••••',
  },
  forgotPassword: {
    label: 'Esqueceu a senha?',
    href: '/recuperar-senha',
  },
  rememberLabel: 'Lembrar de mim',
  submitLabel: 'Entrar',
  redirectHref: '/painel',
  registerPrompt: 'Ainda não tem uma conta?',
  register: {
    label: 'Criar uma conta',
    href: '/cadastre-se',
  },
  copyright: globalContent.copyright,
  securityNote: globalContent.securityNote,
}
