import type { RewriteInput } from './rewrite-input'

const GENERIC_ERROR = 'Rewriting failed. Please try again.'

export class DemoLimitError extends Error {}

type RewriteApiResponse = {
  text?: string
  error?: { message?: string }
}

export async function rewriteViaDemo(input: RewriteInput): Promise<string> {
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
    throw response.status === 429 ? new DemoLimitError(message) : new Error(message)
  }
  if (!data?.text) {
    throw new Error(GENERIC_ERROR)
  }
  return data.text
}
