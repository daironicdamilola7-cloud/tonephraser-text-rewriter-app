import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { errorResponse } from '@/lib/api-errors'
import { clientIp, getDemoLimiter, isDemoStoreConfigured } from '@/lib/rate-limit'
import { parseRewriteInput } from '@/lib/rewrite-input'
import { buildSystemPrompt, buildUserMessage } from '@/lib/rewrite-prompt'
import { DEMO_MODEL } from '@/lib/tones'

export const runtime = 'nodejs'

const DEMO_UNAVAILABLE_MESSAGE = 'The free demo is unavailable right now. Try again later or add your own API key.'
const DEMO_TEMPORARILY_UNAVAILABLE = 'Demo temporarily unavailable'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse(400, 'invalid_json', 'Request body must be valid JSON.')
  }

  const parsed = parseRewriteInput(body)
  if (!parsed.ok) {
    return errorResponse(400, 'invalid_input', parsed.message)
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    console.error('[rewrite] ANTHROPIC_API_KEY is not set')
    return errorResponse(503, 'demo_unavailable', DEMO_UNAVAILABLE_MESSAGE)
  }

  if (!isDemoStoreConfigured()) {
    console.error('[rewrite] Upstash Redis environment variables are missing')
    return errorResponse(503, 'demo_unavailable', DEMO_TEMPORARILY_UNAVAILABLE)
  }

  const key = clientIp(request)
  console.log('[rewrite] demo rate-limit key:', key)

  let quota: { remaining: number; reset: number }
  try {
    const result = await getDemoLimiter().limit(key)
    quota = { remaining: result.remaining, reset: result.reset }
    if (!result.success) {
      return NextResponse.json(
        {
          error: {
            code: 'demo_limit',
            message: 'Daily demo limit reached \u2014 add your own API key for unlimited use.',
          },
          ...quota,
        },
        { status: 429, headers: { 'Cache-Control': 'no-store' } },
      )
    }
  } catch (error) {
    console.error('[rewrite] rate limiter unavailable', error)
    return errorResponse(503, 'demo_unavailable', DEMO_TEMPORARILY_UNAVAILABLE)
  }

  const { text, tone, voiceSample } = parsed.value
  const client = new Anthropic({ apiKey })

  try {
    const message = await client.messages.create({
      model: DEMO_MODEL,
      max_tokens: 1024,
      system: buildSystemPrompt(tone, voiceSample),
      messages: [{ role: 'user', content: buildUserMessage(text, voiceSample) }],
    })

    const rewritten = extractText(message.content)
    if (!rewritten) {
      return errorResponse(502, 'empty_response', 'The model returned no text. Try again.')
    }
    return NextResponse.json({ text: rewritten, ...quota }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof Anthropic.APIError && error.status === 429) {
      return errorResponse(503, 'upstream_busy', 'The demo is busy right now. Try again shortly.')
    }
    console.error('[rewrite] Anthropic request failed', error)
    return errorResponse(502, 'upstream_error', 'Rewriting failed. Please try again.')
  }
}

function extractText(content: Anthropic.ContentBlock[]): string {
  return content
    .flatMap((block) => (block.type === 'text' ? [block.text] : []))
    .join('')
    .trim()
}
