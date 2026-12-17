import { AtendimentosPage } from '@/modules/atendimentos/containers/AtendimentosPage'
import { AtendimentosProvider } from '@/modules/atendimentos/state/AtendimentosProvider'

export default function Page() {
  return (
    <AtendimentosProvider>
      <AtendimentosPage />
    </AtendimentosProvider>
  )
}
