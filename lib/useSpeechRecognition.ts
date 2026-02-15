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

export function useSpeechRecognition(onResult: (transcript: string) => void) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported] = useState(() => !!getSpeechRecognition())
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const onResultRef = useRef(onResult)
  onResultRef.current = onResult

  const stop = useCallback(() => {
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

  const start = useCallback(() => {
    const SR = getSpeechRecognition()
    if (!SR) return
    stop()
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const last = e.results.length - 1
      const item = e.results[last][0]
      const transcript = item.transcript
      if (e.results[last].isFinal) {
        onResultRef.current(transcript)
      }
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
  }, [stop])

  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return {
    isListening,
    isSupported,
    start,
    stop,
    toggle: () => (recognitionRef.current ? stop() : start()),
  }
}
