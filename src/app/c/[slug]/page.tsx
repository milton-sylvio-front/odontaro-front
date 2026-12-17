'use client'

import { PublicBooking } from '@/modules/clinic-tools/surfaces'
import { use } from 'react'

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  return <PublicBooking slug={slug} />
}
