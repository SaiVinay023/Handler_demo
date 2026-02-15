/**
 * Mock AI: decomposes a fuzzy task into 3 micro-steps.
 * Simulates "thinking" with a delay — no list UI; steps go to FocusMode.
 */

const DEMO_DECOMPOSITIONS: Record<string, string[]> = {
  'finish the monthly report': [
    'Open Data Dashboard',
    'Export CSV',
    'Write Summary Paragraph',
  ],
  'clean the kitchen': ['Empty the sink', 'Wipe counters', 'Sweep floor'],
  'prepare for meeting': [
    'Review agenda',
    'Gather notes',
    'Join call 2 min early',
  ],
  default: ['Break it down', 'Start with one step', 'Complete and celebrate'],
}

function normalizeInput(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function getDecompositionForInput(input: string): string[] {
  const key = normalizeInput(input)
  for (const [phrase, steps] of Object.entries(DEMO_DECOMPOSITIONS)) {
    if (phrase !== 'default' && key.includes(phrase)) return [...steps]
  }
  return DEMO_DECOMPOSITIONS.default
}

export function decomposeTask(input: string): Promise<string[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getDecompositionForInput(input))
    }, 1500)
  })
}
