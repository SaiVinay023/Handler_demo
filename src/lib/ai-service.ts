/**
 * AI Orchestrator client. Calls the Next.js API route that uses Gemini.
 * Response: TASK -> steps[] for Focus Mode; INFO -> answer for Knowledge Card.
 */

export type AIResponse =
  | { type: 'TASK'; steps: string[] }
  | { type: 'INFO'; answer: string }

export async function generateResponse(userInput: string): Promise<AIResponse> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userInput: userInput.trim() }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body.error as string) || `AI request failed (${res.status})`)
  }

  const data = (await res.json()) as AIResponse
  if (data.type !== 'TASK' && data.type !== 'INFO') {
    throw new Error('Invalid AI response type')
  }
  return data
}
