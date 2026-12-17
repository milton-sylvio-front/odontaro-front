import type { Metadata } from 'next'
import { FinancePage } from '@/modules/finance/containers/FinancePage'

export const metadata: Metadata = {
  title: 'Financeiro | Odontaro',
  description:
    'Acompanhe a lucratividade, o fluxo de caixa e as transações da clínica.',
}

export default function Financeiro() {
  return <FinancePage />
}
