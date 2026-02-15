/**
 * Client for the Second Brain capture API. Sends input to Llama and returns
 * structured TASK or NOTE with priority/sentiment for the brain store.
 */

export type BrainCaptureResponse =
  | { type: 'TASK'; priority: 'high' | 'medium' | 'low'; content: string; sentiment: string }
  | { type: 'NOTE'; content: string; sentiment: string }

export async function captureToBrain(userInput: string): Promise<BrainCaptureResponse> {
  const res = await fetch('/api/brain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userInput: userInput.trim() }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body.error as string) || `Capture failed (${res.status})`)
  }

  const data = (await res.json()) as BrainCaptureResponse
  if (data.type !== 'TASK' && data.type !== 'NOTE') {
    throw new Error('Invalid capture response type')
  }
  return data
}
