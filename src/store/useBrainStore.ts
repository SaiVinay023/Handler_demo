import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Priority = 'high' | 'medium' | 'low'
export type TaskStatus = 'pending' | 'done'

export type BrainTask = {
  id: string
  title: string
  type: 'task'
  priority: Priority
  status: TaskStatus
  createdAt: number
}

export type JournalEntry = {
  id: string
  content: string
  type: 'note'
  sentiment: string
  createdAt: number
}

export type UserStats = {
  streak: number
  tasksCompleted: number
  lastActive: number
}

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

function sortTasksByPriority(tasks: BrainTask[]): BrainTask[] {
  return [...tasks].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  )
}

function playSuccessFeedback() {
  if (typeof window === 'undefined') return
  try {
    if (navigator.vibrate?.(50)) return
  } catch {
    // ignore
  }
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.15)
  } catch {
    // ignore
  }
}

type BrainState = {
  tasks: BrainTask[]
  journal: JournalEntry[]
  userStats: UserStats
  addTask: (task: Omit<BrainTask, 'id' | 'createdAt' | 'status'>) => void
  completeTask: (id: string) => void
  addNote: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'type'>) => void
  removeTask: (id: string) => void
  updateTaskStatus: (id: string, status: TaskStatus) => void
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useBrainStore = create<BrainState>()(
  persist(
    (set, get) => ({
      tasks: [],
      journal: [],
      userStats: {
        streak: 0,
        tasksCompleted: 0,
        lastActive: 0,
      },

      addTask: (task) => {
        const now = Date.now()
        const newTask: BrainTask = {
          ...task,
          id: generateId(),
          status: 'pending',
          createdAt: now,
        }
        set((state) => {
          const tasks = sortTasksByPriority([...state.tasks, newTask])
          return {
            tasks,
            userStats: {
              ...state.userStats,
              lastActive: now,
            },
          }
        })
      },

      completeTask: (id) => {
        const now = Date.now()
        const { tasks, userStats } = get()
        const prevLastActive = userStats.lastActive
        const dayMs = 24 * 60 * 60 * 1000
        const daysSince = Math.floor((now - prevLastActive) / dayMs)
        const streak =
          daysSince === 0
            ? userStats.streak
            : daysSince === 1
              ? userStats.streak + 1
              : 1
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status: 'done' as const } : t
          ),
          userStats: {
            ...state.userStats,
            streak,
            tasksCompleted: state.userStats.tasksCompleted + 1,
            lastActive: now,
          },
        }))
        playSuccessFeedback()
      },

      addNote: (entry) => {
        const now = Date.now()
        const newEntry: JournalEntry = {
          ...entry,
          id: generateId(),
          type: 'note',
          createdAt: now,
        }
        set((state) => ({
          journal: [newEntry, ...state.journal],
          userStats: { ...state.userStats, lastActive: now },
        }))
      },

      removeTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }))
      },

      updateTaskStatus: (id, status) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, status } : t
          ),
        }))
      },
    }),
    { name: 'fluid-focus-brain', version: 1 }
  )
)
