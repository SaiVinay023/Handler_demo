'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Mic, MicOff, Brain, Inbox } from 'lucide-react'
import { useFocusStore } from '@/store/focusStore'
import { useBrainStore } from '@/src/store/useBrainStore'
import { useSpeechToText } from '@/src/hooks/useSpeechToText'
import { generateResponse } from '@/src/lib/ai-service'
import { captureToBrain } from '@/src/lib/brain-service'
import { cn } from '@/lib/utils'

export function BrainDumpInput() {
  const [input, setInput] = useState(useFocusStore.getState().rawInput)
  const [error, setError] = useState<string | null>(null)
  const [captureToast, setCaptureToast] = useState<string | null>(null)
  const [capturing, setCapturing] = useState(false)
  const requestInFlight = useRef(false)
  const setDecomposing = useFocusStore((s) => s.setDecomposing)
  const goToFocusWithSteps = useFocusStore((s) => s.goToFocusWithSteps)
  const goToKnowledge = useFocusStore((s) => s.goToKnowledge)
  const setRawInput = useFocusStore((s) => s.setRawInput)
  const setViewBrain = useFocusStore((s) => s.setViewBrain)
  const isDecomposing = useFocusStore((s) => s.isDecomposing)
  const addTask = useBrainStore((s) => s.addTask)
  const addNote = useBrainStore((s) => s.addNote)

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
  } = useSpeechToText()

  // While listening, show live transcript in the input; when they stop, input keeps the final text
  useEffect(() => {
    if (isListening) setInput(transcript)
  }, [transcript, isListening])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const trimmed = input.trim()
    if (!trimmed || isDecomposing || requestInFlight.current) return
    requestInFlight.current = true
    setRawInput(trimmed)
    setDecomposing(true)
    try {
      const result = await generateResponse(trimmed)
      if (result.type === 'TASK') {
        goToFocusWithSteps(result.steps)
      } else {
        goToKnowledge(result.answer)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
      setDecomposing(false)
    } finally {
      requestInFlight.current = false
    }
  }

  function handleMicClick() {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  async function handleCaptureToBrain() {
    const trimmed = input.trim()
    if (!trimmed || capturing || isDecomposing) return
    setError(null)
    setCapturing(true)
    try {
      const result = await captureToBrain(trimmed)
      if (result.type === 'TASK') {
        addTask({
          title: result.content,
          type: 'task',
          priority: result.priority,
        })
        setCaptureToast('Task added to Second Brain')
      } else {
        addNote({ content: result.content, sentiment: result.sentiment })
        setCaptureToast('Note added to Second Brain')
      }
      setTimeout(() => setCaptureToast(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Capture failed. Try again.')
    } finally {
      setCapturing(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-xl px-8 py-16"
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <label
          htmlFor="brain-dump"
          className="block text-sm font-medium text-slate-600"
        >
          What’s on your mind?
        </label>
        <div className="relative">
          <textarea
            id="brain-dump"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setError(null)
            }}
            disabled={isDecomposing}
            placeholder="e.g. I need to study for math — or: How do I make pasta?"
            rows={3}
            className="w-full resize-none rounded-3xl border border-slate-200 bg-white/80 px-8 py-6 pr-14 text-lg text-slate-800 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-70"
          />
          {isSupported && (
            <motion.button
              type="button"
              onClick={handleMicClick}
              disabled={isDecomposing}
              aria-label={isListening ? 'Stop listening' : 'Start voice input'}
              animate={isListening ? { scale: [1, 1.08, 1] } : {}}
              transition={
                isListening
                  ? { repeat: Infinity, duration: 1.2, ease: 'easeInOut' }
                  : {}
              }
              className={cn(
                'absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl border transition',
                isListening
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-500'
                  : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
              )}
            >
              {isListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </motion.button>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={setViewBrain}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Inbox className="h-4 w-4" />
            Second Brain
          </button>
          <div className="flex gap-3">
            <motion.button
              type="button"
              onClick={handleCaptureToBrain}
              disabled={!input.trim() || capturing || isDecomposing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 rounded-3xl border border-indigo-200 bg-indigo-50 px-6 py-3 text-sm font-medium text-indigo-700 transition disabled:pointer-events-none disabled:opacity-50"
            >
              {capturing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Brain className="h-4 w-4" />
              )}
              Capture to Brain
            </motion.button>
            <motion.button
              type="submit"
              disabled={!input.trim() || isDecomposing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 rounded-3xl bg-indigo-500 px-8 py-4 text-base font-medium text-white shadow-md transition disabled:pointer-events-none disabled:opacity-50"
            >
              {isDecomposing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Thinking…
                </>
              ) : (
                'Go'
              )}
            </motion.button>
          </div>
        </div>
      </form>
      <AnimatePresence>
        {captureToast && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 text-center text-sm text-emerald-600"
            role="status"
          >
            {captureToast}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  )
}