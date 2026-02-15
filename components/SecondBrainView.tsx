'use client'

import { motion } from 'framer-motion'
import { Brain, Check, ChevronLeft, Flame, FileText } from 'lucide-react'
import { useBrainStore, type BrainTask, type Priority } from '@/src/store/useBrainStore'
import { useFocusStore } from '@/store/focusStore'
import { cn } from '@/lib/utils'

const priorityLabel: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

const priorityColor: Record<Priority, string> = {
  high: 'bg-amber-500/15 text-amber-700 border-amber-200',
  medium: 'bg-slate-100 text-slate-700 border-slate-200',
  low: 'bg-slate-50 text-slate-500 border-slate-200',
}

export function SecondBrainView() {
  const { tasks, journal, userStats, completeTask, removeTask } = useBrainStore()
  const setView = useFocusStore((s) => s.setView)

  const pendingTasks = tasks.filter((t) => t.status === 'pending')
  const doneTasks = tasks.filter((t) => t.status === 'done')

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('brain-dump')}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex items-center gap-2 rounded-2xl bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-700">
            <Brain className="h-4 w-4" />
            Second Brain
          </div>
        </div>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-slate-800">
            <Flame className="h-5 w-5 text-amber-500" />
            Your stats
          </h2>
          <div className="flex gap-6">
            <div>
              <p className="text-2xl font-semibold text-slate-800">{userStats.streak}</p>
              <p className="text-sm text-slate-500">Day streak</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-slate-800">{userStats.tasksCompleted}</p>
              <p className="text-sm text-slate-500">Tasks done</p>
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-10"
        >
          <h2 className="mb-4 text-lg font-medium text-slate-800">Tasks</h2>
          {pendingTasks.length === 0 && doneTasks.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-slate-500">
              No tasks yet. Use “Capture to Second Brain” from the main input.
            </p>
          ) : (
            <ul className="space-y-3">
              {pendingTasks.map((task) => (
                <TaskRow key={task.id} task={task} onComplete={completeTask} onRemove={removeTask} />
              ))}
              {doneTasks.map((task) => (
                <TaskRow key={task.id} task={task} onComplete={completeTask} onRemove={removeTask} />
              ))}
            </ul>
          )}
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-slate-800">
            <FileText className="h-5 w-5" />
            Journal
          </h2>
          {journal.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-slate-200 bg-white py-8 text-center text-slate-500">
              No notes yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {journal.slice(0, 20).map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-3xl border border-slate-200 bg-white px-5 py-4 text-slate-700"
                >
                  {entry.content}
                  <p className="mt-2 text-xs text-slate-400">
                    {entry.sentiment} · {new Date(entry.createdAt).toLocaleDateString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </motion.section>
      </div>
    </div>
  )
}

function TaskRow({
  task,
  onComplete,
  onRemove,
}: {
  task: BrainTask
  onComplete: (id: string) => void
  onRemove: (id: string) => void
}) {
  const isDone = task.status === 'done'
  return (
    <motion.li
      layout
      className={cn(
        'flex items-center gap-3 rounded-3xl border bg-white px-5 py-4',
        isDone ? 'border-slate-100 bg-slate-50/50' : 'border-slate-200'
      )}
    >
      <button
        type="button"
        onClick={() => !isDone && onComplete(task.id)}
        disabled={isDone}
        aria-label={isDone ? 'Done' : 'Mark done'}
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border transition',
          isDone
            ? 'border-emerald-200 bg-emerald-500/20 text-emerald-600'
            : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-500/10'
        )}
      >
        {isDone ? <Check className="h-4 w-4" /> : <span className="h-3 w-3 rounded-full border-2 border-slate-300" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('font-medium text-slate-800', isDone && 'line-through text-slate-500')}>
          {task.title}
        </p>
        <span
          className={cn(
            'mt-1 inline-block rounded-xl border px-2 py-0.5 text-xs',
            priorityColor[task.priority]
          )}
        >
          {priorityLabel[task.priority]}
        </span>
      </div>
      {!isDone && (
        <button
          type="button"
          onClick={() => onRemove(task.id)}
          className="text-slate-400 hover:text-red-500"
          aria-label="Remove"
        >
          ×
        </button>
      )}
    </motion.li>
  )
}
