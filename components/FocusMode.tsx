'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '@/store/focusStore'
import { FocusCardStack } from '@/components/FocusCardStack'
import { DistractionButton } from '@/components/DistractionButton'
import { cn } from '@/lib/utils'

/**
 * Focus view: no sidebars, headers, or clocks. Slate-50 canvas.
 * Renders FocusCardStack (queue) + DistractionButton + Liquid Time toast.
 */
export function FocusMode() {
  const {
    steps,
    currentStepIndex,
    completeCurrentStep,
    triggerRecalibrate,
    showRecalibrateToast,
    isShimmering,
    resetToBrainDump,
  } = useFocusStore()

  const taskQueue = steps.slice(currentStepIndex)
  const hasCurrentTask = taskQueue.length > 0

  if (!hasCurrentTask) {
    return (
      <div className="min-h-screen bg-slate-50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex min-h-screen flex-col items-center justify-center px-8"
        >
          <p className="text-slate-600">All done. Ready for the next thing?</p>
          <motion.button
            type="button"
            onClick={resetToBrainDump}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-8 rounded-3xl bg-indigo-500 px-8 py-4 text-white"
          >
            New focus
          </motion.button>
        </motion.div>
      </div>
    )
  }

  return (
    <>
      <div
        className={cn(
          'min-h-screen transition-[opacity] duration-1000',
          isShimmering && 'shimmer-active'
        )}
      >
        <FocusCardStack
          tasks={taskQueue}
          onCompleteCurrent={completeCurrentStep}
        />
      </div>

      <DistractionButton onClick={triggerRecalibrate} />

      <AnimatePresence>
        {showRecalibrateToast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 left-6 right-6 z-30 mx-auto max-w-sm rounded-3xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-700 shadow-lg"
          >
            Adjusting flow… Dropping low priority items to maintain energy.
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
