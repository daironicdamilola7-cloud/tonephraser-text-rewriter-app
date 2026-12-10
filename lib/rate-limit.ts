import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const DEMO_REWRITES_PER_DAY = 5
const WAITLIST_JOINS_PER_HOUR = 10

let redis: Redis | undefined
let demoLimiter: Ratelimit | undefined
let waitlistLimiter: Ratelimit | undefined

function getRedis(): Redis {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) {
    throw new Error('Upstash Redis environment variables are not configured')
  }
  redis ??= new Redis({ url, token })
  return redis
}

export function getDemoLimiter(): Ratelimit {
  demoLimiter ??= new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(DEMO_REWRITES_PER_DAY, '1 d'),
    prefix: 'tonephraser:demo',
  })
  return demoLimiter
}

export function getWaitlistLimiter(): Ratelimit {
  waitlistLimiter ??= new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.fixedWindow(WAITLIST_JOINS_PER_HOUR, '1 h'),
    prefix: 'tonephraser:waitlist',
  })
  return waitlistLimiter
}

export function isDemoStoreConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
}

export function clientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwardedFor || request.headers.get('x-real-ip') || 'unknown'
}
