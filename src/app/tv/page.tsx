import type { Metadata } from 'next'
import { TvPanelPage } from '@/modules/tv/TvPanelPage'

export const metadata: Metadata = {
  title: 'Painel de chamada | Odontaro',
}

export default function Page() {
  return <TvPanelPage slug={null} />
}
