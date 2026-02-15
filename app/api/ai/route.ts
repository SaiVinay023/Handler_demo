import { NextResponse } from 'next/server'

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2'

const SYSTEM_PROMPT = `You are a helpful assistant. Classify the user's input into one of two types:

1. TASK: The user wants to do work. Break the task into small, executable steps. Return a JSON object: { "type": "TASK", "steps": ["First step", "Second step", ...] }.
   - Each step must be one clear, doable action (one thing the user can do in a short time).
   - Use as many steps as needed: simple tasks = 2-5 steps, big or complex tasks = more steps (6, 8, 10, or more). Do not group multiple actions into one step.
   - Order steps logically (first things first). Keep each step short and specific.

2. INFO: The user asks a question (e.g. recipe, how-to, fact). Return: { "type": "INFO", "answer": "Brief, clear answer here." }. Keep the answer concise and readable.

Reply with ONLY the JSON object, no markdown and no extra text.`

export type AIResponse =
  | { type: 'TASK'; steps: string[] }
  | { type: 'INFO'; answer: string }

export async function POST(request: Request) {
  try {
    const { userInput } = (await request.json()) as { userInput?: string }
    const text = typeof userInput === 'string' ? userInput.trim() : ''
    if (!text) {
      return NextResponse.json(
        { error: 'Missing userInput' },
        { status: 400 }
      )
    }

    const prompt = `${SYSTEM_PROMPT}\n\nUser input: ${text}`

    const res = await fetch(`${OLLAMA_BASE}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error('Ollama error:', res.status, errText)
      if (res.status === 404) {
        return NextResponse.json(
          { error: `Model "${OLLAMA_MODEL}" not found. Run: ollama pull ${OLLAMA_MODEL}` },
          { status: 503 }
        )
      }
      if (res.status === 503 || res.status === 500) {
        return NextResponse.json(
          { error: 'Ollama is busy or not running. Start Ollama and try again.' },
          { status: 503 }
        )
      }
      return NextResponse.json(
        { error: 'Ollama request failed' },
        { status: 502 }
      )
    }

    const data = (await res.json()) as { response?: string }
    const raw = (data.response ?? '').trim()
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    const jsonStr = jsonMatch ? jsonMatch[0] : raw
    let parsed: AIResponse
    try {
      parsed = JSON.parse(jsonStr) as AIResponse
    } catch {
      return NextResponse.json(
        { error: 'Invalid AI response format', raw },
        { status: 502 }
      )
    }

    if (parsed.type === 'TASK' && Array.isArray(parsed.steps)) {
      const steps = parsed.steps
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim())
        .filter(Boolean)
      if (steps.length === 0) {
        return NextResponse.json(
          { error: 'AI returned no valid steps', raw },
          { status: 502 }
        )
      }
      return NextResponse.json({ type: 'TASK' as const, steps })
    }
    if (parsed.type === 'INFO' && typeof parsed.answer === 'string') {
      return NextResponse.json(parsed)
    }

    return NextResponse.json(
      { error: 'Unexpected AI response shape', parsed },
      { status: 502 }
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : ''
    const isConnectionRefused =
      message.includes('ECONNREFUSED') ||
      message.includes('fetch failed') ||
      message.includes('Failed to fetch')
    if (isConnectionRefused) {
      return NextResponse.json(
        { error: 'Cannot reach Ollama. Is it running? Start with: ollama serve' },
        { status: 503 }
      )
    }
    console.error('AI route error:', err)
    return NextResponse.json(
      { error: 'AI request failed' },
      { status: 500 }
    )
  }
}
