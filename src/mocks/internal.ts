import type { InternalContent } from '@/modules/internal/types/internal'

export const internalContent: InternalContent = {
  brandName: 'Odontaro',
  navigation: [
    {
      label: 'Painel',
      href: '/painel',
      icon: 'panel',
      title: 'Visão Geral do Painel',
      description: 'Bem-vinda de volta, Dra. Joana Silva',
    },
    {
      label: 'Agendamentos',
      href: '/agendamentos',
      icon: 'calendar',
      title: 'Agenda e Marcações',
      description: 'Consultas da semana, lembretes e encaixes',
    },
    {
      label: 'Pacientes',
      href: '/pacientes',
      icon: 'patients',
      title: 'Gestão de Pacientes',
      description: 'Prontuários e cadastros da clínica',
    },
    {
      label: 'Financeiro',
      href: '/financeiro',
      icon: 'finance',
      title: 'Gestão Financeira',
      description:
        'Acompanhe a lucratividade e o fluxo de caixa da sua clínica',
    },
    {
      label: 'Reativação com IA',
      href: '/reativacao',
      icon: 'reactivation',
      title: 'Reativação de Pacientes Odontaro IA',
      description:
        'Converta registros inativos em novas consultas automaticamente',
    },
    {
      label: 'Atendimentos',
      href: '/atendimentos',
      icon: 'reception',
      title: 'Atendimentos do dia',
      description: 'A fila inteira, do jeito que cada equipe vê.',
    },
    {
      label: 'CRM',
      href: '/crm',
      icon: 'crm',
      title: 'Funil de pacientes',
      description: 'Do lead do site ao paciente em tratamento',
    },
    {
      label: 'Indicadores',
      href: '/indicadores',
      icon: 'reports',
      title: 'Indicadores do mês',
      description: 'Atendimentos, faltas, receita e repasse',
    },
    {
      label: 'Site da clínica',
      href: '/site',
      icon: 'site',
      title: 'Site e agenda pública',
      description: 'Endereço, chave Pix e publicação da agenda',
    },
    {
      label: 'Conversas',
      href: '/conversas',
      icon: 'inbox',
      title: 'Conversas da clínica',
      description:
        'Caixa de entrada por telefone, sem misturar com o prontuário',
    },
    {
      label: 'Integrações',
      href: '/integracoes',
      icon: 'integrations',
      title: 'Integrações',
      description: 'Chaves de API e webhooks para n8n e outros sistemas',
    },
    {
      label: 'Meu perfil',
      href: '/meu-perfil',
      icon: 'profile',
      title: 'Meu perfil',
      description: 'Dados profissionais e preferências da conta',
    },
  ],
  user: {
    name: 'Dra. Joana Silva',
    role: 'Diretora Clínica',
    initials: 'JS',
  },
  plan: {
    name: 'Plano IA Clínica',
    badge: 'PRO',
    usedPercent: 75,
    usageLabel: '75% do armazenamento utilizado',
  },
  logout: {
    label: 'Sair',
    href: '/entrar',
  },
  notifications: {
    label: 'Notificações',
    items: [
      {
        id: 'pending-reactivation',
        title: '5 reativações pendentes',
        description: 'A sequência de IA aguarda a sua revisão.',
      },
    ],
  },
}
