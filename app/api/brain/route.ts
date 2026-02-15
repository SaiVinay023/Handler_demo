import { NextResponse } from 'next/server'

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2'

const CAPTURE_SYSTEM_PROMPT = `You are a helpful assistant that captures tasks and notes with context.

For each user input, return exactly one JSON object with this structure:
- If the user states a task or to-do: { "type": "TASK", "priority": "HIGH" | "MEDIUM" | "LOW", "content": "Single clear task description", "sentiment": "positive" | "neutral" | "stressed" }
- If the user states a note, thought, or journal entry: { "type": "NOTE", "content": "The note text", "sentiment": "positive" | "neutral" | "stressed" }

Rules:
- priority: Use HIGH for urgent/important, MEDIUM for normal, LOW for when time allows.
- content: One short, clear phrase. For TASK, one actionable item. For NOTE, the captured thought.
- sentiment: Infer from tone (e.g. stressed if they sound overwhelmed, positive if excited).

Reply with ONLY the JSON object, no markdown and no extra text.`

export type BrainCaptureResponse =
  | { type: 'TASK'; priority: 'HIGH' | 'MEDIUM' | 'LOW'; content: string; sentiment: string }
  | { type: 'NOTE'; content: string; sentiment: string }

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

    const prompt = `${CAPTURE_SYSTEM_PROMPT}\n\nUser input: ${text}`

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
      console.error('Ollama brain error:', res.status, errText)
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
    let parsed: BrainCaptureResponse
    try {
      parsed = JSON.parse(jsonStr) as BrainCaptureResponse
    } catch {
      return NextResponse.json(
        { error: 'Invalid AI response format', raw },
        { status: 502 }
      )
    }

    if (parsed.type === 'TASK') {
      const priority = (parsed.priority?.toLowerCase() ?? 'medium') as 'high' | 'medium' | 'low'
      const content = (parsed.content ?? '').trim()
      if (!content) {
        return NextResponse.json(
          { error: 'AI returned empty task content', raw },
          { status: 502 }
        )
      }
      return NextResponse.json({
        type: 'TASK' as const,
        priority: priority in { high: 1, medium: 1, low: 1 } ? priority : 'medium',
        content,
        sentiment: parsed.sentiment ?? 'neutral',
      })
    }
    if (parsed.type === 'NOTE') {
      const content = (parsed.content ?? '').trim()
      if (!content) {
        return NextResponse.json(
          { error: 'AI returned empty note content', raw },
          { status: 502 }
        )
      }
      return NextResponse.json({
        type: 'NOTE' as const,
        content,
        sentiment: parsed.sentiment ?? 'neutral',
      })
    }

    return NextResponse.json(
      { error: 'Unexpected AI response type', parsed },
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
    console.error('Brain route error:', err)
    return NextResponse.json(
      { error: 'Capture request failed' },
      { status: 500 }
    )
  }
}
