'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition
    webkitSpeechRecognition?: new () => SpeechRecognition
  }
}

function getSpeechRecognition(): (new () => SpeechRecognition) | null {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

/**
 * Voice input via Web Speech API. No external paid packages.
 * Exposes: isListening (for e.g. pulsing mic), transcript, startListening, stopListening.
 */
export function useSpeechToText() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const stopListening = useCallback(() => {
    const rec = recognitionRef.current
    if (rec) {
      try {
        rec.stop()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const startListening = useCallback(() => {
    const SR = getSpeechRecognition()
    if (!SR) return
    stopListening()
    setTranscript('')
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (e: SpeechRecognitionEvent) => {
      let full = ''
      for (let i = 0; i < e.results.length; i++) {
        full += e.results[i][0].transcript
        if (!e.results[i].isFinal) full += ' '
      }
      setTranscript(full.trim())
    }
    rec.onend = () => {
      recognitionRef.current = null
      setIsListening(false)
    }
    rec.onerror = () => {
      recognitionRef.current = null
      setIsListening(false)
    }
    try {
      rec.start()
      recognitionRef.current = rec
      setIsListening(true)
    } catch {
      setIsListening(false)
    }
  }, [stopListening])

  useEffect(() => {
    return () => {
      stopListening()
    }
  }, [stopListening])

  const isSupported = typeof window !== 'undefined' && !!getSpeechRecognition()

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported,
  }
}
