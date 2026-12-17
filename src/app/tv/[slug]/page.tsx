import type { Metadata } from 'next'
import { Suspense } from 'react'
import { TvPanelPage } from '@/modules/tv/TvPanelPage'

export const metadata: Metadata = {
  title: 'Painel de chamada | Odontaro',
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<TvPanelFallback />}>
      <TvPanelRoute params={params} />
    </Suspense>
  )
}

async function TvPanelRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <TvPanelPage slug={slug} />
}

function TvPanelFallback() {
  return (
    <main className='flex min-h-screen items-center justify-center bg-[#07141c] text-white'>
      Carregando painel...
    </main>
  )
}
