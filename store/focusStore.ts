import { create } from 'zustand'

export type View = 'brain-dump' | 'focus' | 'knowledge' | 'brain'

type FocusState = {
  view: View
  steps: string[]
  currentStepIndex: number
  isDecomposing: boolean
  rawInput: string
  knowledgeAnswer: string
  showRecalibrateToast: boolean
  isShimmering: boolean
  // Actions
  setSteps: (steps: string[]) => void
  setCurrentStepIndex: (index: number) => void
  setDecomposing: (v: boolean) => void
  setView: (view: View) => void
  setRawInput: (input: string) => void
  goToFocusWithSteps: (steps: string[]) => void
  goToKnowledge: (answer: string) => void
  completeCurrentStep: () => void
  triggerRecalibrate: () => void
  dismissRecalibrateToast: () => void
  resetToBrainDump: () => void
  setViewBrain: () => void
}

export const useFocusStore = create<FocusState>((set, get) => ({
  view: 'brain-dump',
  steps: ['Open Data Dashboard', 'Export CSV', 'Write Summary Paragraph'],
  currentStepIndex: 0,
  isDecomposing: false,
  rawInput: 'Finish the monthly report',
  knowledgeAnswer: '',
  showRecalibrateToast: false,
  isShimmering: false,

  setSteps: (steps) => set({ steps }),
  setCurrentStepIndex: (index) => set({ currentStepIndex: index }),
  setDecomposing: (v) => set({ isDecomposing: v }),
  setView: (view) => set({ view }),
  setRawInput: (input) => set({ rawInput: input }),
  goToFocusWithSteps: (steps) =>
    set({ steps, currentStepIndex: 0, view: 'focus', isDecomposing: false }),
  goToKnowledge: (answer) =>
    set({ knowledgeAnswer: answer, view: 'knowledge', isDecomposing: false }),

  completeCurrentStep: () => {
    const { steps, currentStepIndex } = get()
    if (currentStepIndex >= steps.length - 1) {
      set({ view: 'brain-dump', steps: [], currentStepIndex: 0, rawInput: '' })
      return
    }
    set({ currentStepIndex: currentStepIndex + 1 })
  },

  triggerRecalibrate: () => {
    set({ showRecalibrateToast: true, isShimmering: true })
    setTimeout(() => set({ isShimmering: false }), 2000)
    setTimeout(() => set({ showRecalibrateToast: false }), 4000)
    const { steps, currentStepIndex } = get()
    if (steps.length <= 1) return
    const current = steps[currentStepIndex]
    const rest = steps.filter((_, i) => i !== currentStepIndex)
    const shuffled = [...rest, current]
    set({ steps: shuffled, currentStepIndex: 0 })
  },

  dismissRecalibrateToast: () => set({ showRecalibrateToast: false }),
  setViewBrain: () => set({ view: 'brain' }),
  resetToBrainDump: () =>
    set({
      view: 'brain-dump',
      steps: [],
      currentStepIndex: 0,
      rawInput: '',
      knowledgeAnswer: '',
      showRecalibrateToast: false,
      isShimmering: false,
    }),
}))
