import type { RewriteInput } from './rewrite-input'

const GENERIC_ERROR = 'Rewriting failed. Please try again.'

export type DemoResult = { text: string; remaining: number }

export class DemoLimitError extends Error {
  readonly remaining: number

  constructor(message: string, remaining: number) {
    super(message)
    this.remaining = remaining
  }
}

type RewriteApiResponse = {
  text?: string
  remaining?: number
  reset?: number
  error?: { message?: string }
}

export async function rewriteViaDemo(input: RewriteInput): Promise<DemoResult> {
  let response: Response
  try {
    response = await fetch('/api/rewrite', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }

  const data = (await response.json().catch(() => null)) as RewriteApiResponse | null

  if (!response.ok) {
    const message = data?.error?.message ?? GENERIC_ERROR
    if (response.status === 429) {
      throw new DemoLimitError(message, data?.remaining ?? 0)
    }
    throw new Error(message)
  }
  if (!data?.text || data.remaining === undefined) {
    throw new Error(GENERIC_ERROR)
  }
  return { text: data.text, remaining: data.remaining }
}
