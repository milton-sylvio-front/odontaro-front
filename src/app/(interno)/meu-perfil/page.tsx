import type { Metadata } from 'next'
import { ProfilePage } from '@/modules/profile/containers/ProfilePage'

export const metadata: Metadata = {
  title: 'Meu perfil | Odontaro',
  description: 'Dados profissionais e preferências da conta.',
}

export default function MeuPerfil() {
  return <ProfilePage />
}
