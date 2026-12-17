import { Suspense } from 'react'
import { PublicBooking } from '@/modules/clinic-tools/surfaces'

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PublicBookingFallback />}>
      <PublicBookingRoute params={params} />
    </Suspense>
  )
}

async function PublicBookingRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PublicBooking slug={slug} />
}

function PublicBookingFallback() {
  return (
    <main
      aria-hidden='true'
      className='mx-auto flex min-h-screen max-w-3xl flex-col gap-6 bg-[#f7f9fb] px-6 py-12'
    >
      <div className='h-4 w-32 animate-pulse rounded bg-slate-200' />
      <div className='h-9 w-64 max-w-full animate-pulse rounded bg-slate-200' />
    </main>
  )
}
