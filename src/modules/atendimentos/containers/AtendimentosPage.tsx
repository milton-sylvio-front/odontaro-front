'use client'

import { AttendanceQueue } from '@/modules/atendimentos/components/AttendanceQueue'
import { AttendanceStats } from '@/modules/atendimentos/components/AttendanceStats'
import { CashPanel } from '@/modules/atendimentos/components/CashPanel'
import { PayDialog } from '@/modules/atendimentos/components/PayDialog'
import { ExamsPanel, TasksPanel } from '@/modules/atendimentos/components/TasksPanel'
import { WalkInDialog } from '@/modules/atendimentos/components/WalkInDialog'
import { useAtendimentos } from '@/modules/atendimentos/state/AtendimentosProvider'

export function AtendimentosPage() {
  const { error, boardError, toast, addOpen, payFor } = useAtendimentos()
  const message = error || boardError

  return (
    <div className='space-y-4'>
      {message ? (
        <p className='rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700' role='alert'>
          {message}
        </p>
      ) : null}
      {toast ? (
        <p className='rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800' role='status'>
          {toast}
        </p>
      ) : null}

      <AttendanceStats />

      <div className='grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]'>
        <AttendanceQueue />
        <aside className='space-y-4'>
          <CashPanel />
          <TasksPanel />
          <ExamsPanel />
        </aside>
      </div>

      {addOpen ? <WalkInDialog /> : null}
      {payFor ? <PayDialog /> : null}
    </div>
  )
}
