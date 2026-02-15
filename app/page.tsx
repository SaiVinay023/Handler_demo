'use client'

import { useFocusStore } from '@/store/focusStore'
import { BrainDumpInput } from '@/components/BrainDumpInput'
import { FocusMode } from '@/components/FocusMode'
import { KnowledgeCard } from '@/components/KnowledgeCard'
import { SecondBrainView } from '@/components/SecondBrainView'

export default function Home() {
  const view = useFocusStore((s) => s.view)

  return (
    <main className="min-h-screen bg-slate-50">
      {view === 'knowledge' && <KnowledgeCard />}
      {view === 'focus' && <FocusMode />}
      {view === 'brain' && <SecondBrainView />}
      {view === 'brain-dump' && <BrainDumpInput />}
    </main>
  )
}
