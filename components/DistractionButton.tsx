'use client'

import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

type DistractionButtonProps = {
  onClick: () => void
  className?: string
}

/**
 * Phase 3: Liquid Time — small, ghost, bottom-right. No guilt, triggers recalibrateFlow.
 */
export function DistractionButton({ onClick, className }: DistractionButtonProps) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      onClick={onClick}
      className={cn(
        'fixed bottom-8 right-6 flex items-center gap-2 rounded-3xl border border-transparent bg-transparent px-4 py-3 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-700',
        className
      )}
      aria-label="I got distracted"
    >
      <Zap className="h-4 w-4 text-amber-500" aria-hidden />
      I got distracted
    </motion.button>
  )
}
