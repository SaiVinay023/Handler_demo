'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const BACK_CARD_COUNT = 3
const SQUISH_DURATION_MS = 400

type FocusCardStackProps = {
  /** Queue: index 0 = current task, rest = future. */
  tasks: string[]
  onCompleteCurrent: () => void
  className?: string
}

/**
 * Phase 1: Card Stack view — current task front and center, next 2–3 as blurred depth.
 * Phase 2: On Done, card squishes (scaleY: 0.1), next card springs forward; optional sparkle.
 */
export function FocusCardStack({
  tasks,
  onCompleteCurrent,
  className,
}: FocusCardStackProps) {
  const [isSquishing, setIsSquishing] = useState(false)

  const currentTask = tasks[0]
  const futureTasks = tasks.slice(1, 1 + BACK_CARD_COUNT)

  function handleDone() {
    if (isSquishing || !currentTask) return
    setIsSquishing(true)
    setTimeout(() => {
      onCompleteCurrent()
      setIsSquishing(false)
    }, SQUISH_DURATION_MS)
  }

  if (!currentTask) {
    return null
  }

  return (
    <div
      className={cn('min-h-screen bg-slate-50 px-8 pb-32 pt-16', className)}
    >
      <div className="relative mx-auto max-w-lg">
        {/* Future cards: depth only — scale, opacity, blur (NOISE ZERO: not distinct) */}
        {futureTasks.map((_, i) => (
          <motion.div
            key={`back-${i}`}
            layout
            initial={false}
            animate={{
              scale: 1 - (i + 1) * 0.05,
              opacity: 0.4 - i * 0.12,
              y: (i + 1) * 16,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="absolute inset-x-0 top-0 rounded-3xl border border-slate-200/50 bg-slate-100/90 py-8"
            style={{
              zIndex: 10 - i,
              filter: 'blur(6px)',
              WebkitBackfaceVisibility: 'hidden',
            }}
            aria-hidden
          />
        ))}

        {/* Current card: front and center */}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={currentTask}
            layout
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              scaleY: 0.1,
              opacity: 0,
              transition: {
                duration: 0.4,
                ease: [0.4, 0, 0.2, 1],
              },
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="focus-card-bg relative z-20 overflow-hidden rounded-3xl border border-slate-200/80 px-8 py-14 shadow-xl"
          >
            {/* Sparkle / glow on Done (Phase 2) */}
            <AnimatePresence>
              {isSquishing && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1.8 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 rounded-3xl bg-amber-500/15"
                    aria-hidden
                  />
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0.9, scale: 0, x: 0, y: 0 }}
                      animate={{
                        opacity: 0,
                        scale: 1,
                        x: Math.cos((i * 45 * Math.PI) / 180) * 48,
                        y: Math.sin((i * 45 * Math.PI) / 180) * 48,
                      }}
                      transition={{ duration: 0.35 }}
                      className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/50"
                      aria-hidden
                    />
                  ))}
                </>
              )}
            </AnimatePresence>

            <p className="relative text-2xl font-medium leading-snug text-slate-800 sm:text-3xl">
              {currentTask}
            </p>

            <motion.button
              onClick={handleDone}
              disabled={isSquishing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-10 flex items-center gap-2 rounded-3xl bg-indigo-500 px-8 py-4 text-base font-medium text-white shadow-md transition disabled:pointer-events-none disabled:opacity-70"
            >
              <Check className="h-5 w-5" />
              Done
            </motion.button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
