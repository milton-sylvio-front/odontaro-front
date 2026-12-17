'use client'

import { AttendanceQueue } from '@/modules/atendimentos/components/AttendanceQueue'
import { AttendanceStats } from '@/modules/atendimentos/components/AttendanceStats'
import { CashPanel } from '@/modules/atendimentos/components/CashPanel'
import { PayDialog } from '@/modules/atendimentos/components/PayDialog'
import { TasksPanel } from '@/modules/atendimentos/components/TasksPanel'
import { WalkInDialog } from '@/modules/atendimentos/components/WalkInDialog'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function AtendimentosPage() {
  const { error, boardError, toast, addOpen, hasBoard, payFor } =
    useAtendimentos()
  const message = error || boardError

  return (
    <div className='space-y-5'>
      {message && (
        <p
          className='rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700'
          role='alert'
        >
          {message}
        </p>
      )}
      {toast && (
        <p
          className='rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800'
          role='status'
        >
          {toast}
        </p>
      )}

      <AttendanceStats />

      <div className='grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]'>
        <AttendanceQueue />
        <aside className='space-y-4'>
          <CashPanel />
          <TasksPanel />
        </aside>
      </div>

      {addOpen && hasBoard ? <WalkInDialog /> : null}
      {payFor ? <PayDialog /> : null}
    </div>
  )
}
