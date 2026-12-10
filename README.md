# Tonephraser

Rewrite any text in the tone you choose, with Claude.

**Live app:** [https://tonephraser-text-rewriter-app.vercel.app/](https://tonephraser-text-rewriter-app.vercel.app/)

<!-- Screenshot placeholder: replace with a screenshot of /rewrite -->
![Tonephraser rewrite screen](docs/screenshot.png)

## Tiers

| Tier | Price | What you get |
| --- | --- | --- |
| **Free demo** | Free | Rewrites run on the server's Anthropic key with Claude Haiku 5.5. Limited to 5 rewrites per day per IP address. No sign-up. |
| **Your own key** | Free | Unlimited rewrites with Claude Haiku 5.5 or Sonnet 5.5. Usage bills to your own Anthropic account. |
| **Pro** | Coming soon | Managed access with no API key, higher limits, and saved voice profiles. |

## How your key is protected

- In **Your own key** mode, your Anthropic key is saved in your browser's `localStorage` and sent from your browser directly to `api.anthropic.com`. It is never sent to or stored on Tonephraser's servers.
- You can remove your saved key at any time with **Remove key** in the "Your own key" panel. This clears it from your browser.
- Anyone who can run JavaScript on the page, such as a malicious browser extension or an injected third-party script, could read a key saved in `localStorage`. Use a key you can revoke, and rotate it if you think it has been exposed.
- In **Free demo** mode, the server's `ANTHROPIC_API_KEY` is used on the server and never reaches the browser.

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) with React 19 and Tailwind CSS
- [Anthropic API](https://docs.anthropic.com) via the official TypeScript SDK
- [Upstash Redis](https://upstash.com) with `@upstash/ratelimit` for the free demo's daily limit
- [Supabase](https://supabase.com) for the waitlist
- [Vercel](https://vercel.com) for hosting and analytics

## Running locally

Requirements: Node.js 20 or later and pnpm.

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Copy the example environment file and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Used for |
   | --- | --- |
   | `ANTHROPIC_API_KEY` | Server-side key for the free demo |
   | `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Waitlist |
   | `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis rate limit for the free demo |

   The free demo returns `503 Demo temporarily unavailable` when the Redis variables are missing or Redis is unreachable. It does not run without its limit. **Your own key** mode does not need any of these variables.

3. Start the dev server:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000/rewrite](http://localhost:3000/rewrite).
