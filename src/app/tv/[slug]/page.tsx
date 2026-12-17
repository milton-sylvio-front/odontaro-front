import type { Metadata } from 'next'
import { TvPanelPage } from '@/modules/tv/TvPanelPage'

export const metadata: Metadata = {
  title: 'Painel de chamada | Odontaro',
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <TvPanelPage slug={slug} />
}
