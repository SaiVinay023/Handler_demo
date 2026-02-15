'use client'

import { motion } from 'framer-motion'
import { useFocusStore } from '@/store/focusStore'

/**
 * Simple clean card displaying the AI answer for INFO-type queries (recipe, how-to, fact).
 */
export function KnowledgeCard() {
  const { knowledgeAnswer, resetToBrainDump } = useFocusStore()

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-slate-50 px-6 py-16"
    >
      <div className="mx-auto max-w-2xl">
        <div className="focus-card-bg rounded-3xl border border-slate-200/80 px-8 py-12 shadow-xl">
          <div className="prose prose-slate max-w-none">
            <p className="whitespace-pre-wrap text-slate-800 text-lg leading-relaxed">
              {knowledgeAnswer || 'No answer to display.'}
            </p>
          </div>
          <motion.button
            type="button"
            onClick={resetToBrainDump}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-8 rounded-3xl bg-indigo-500 px-8 py-4 text-base font-medium text-white shadow-md"
          >
            New question
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
