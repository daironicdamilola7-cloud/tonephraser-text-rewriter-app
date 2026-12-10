'use client'

import { useState } from 'react'

export type RewriteRequest =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; text: string }
  | { status: 'error'; message: string }
  | { status: 'limit'; message: string }

type ResultPanelProps = {
  request: RewriteRequest
  onUseOwnKey: () => void
}

const panelClass = 'min-h-72 rounded-lg border border-border bg-card p-6 md:p-8'

export function ResultPanel({ request, onUseOwnKey }: ResultPanelProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null)

  async function copyResult(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(text)
    } catch {
      setCopiedText(null)
    }
  }

  if (request.status === 'loading') {
    return (
      <div className={panelClass} role="status" aria-live="polite">
        <p className="text-muted-foreground">Rewriting…</p>
        <div className="mt-6 flex flex-col gap-3 motion-safe:animate-pulse" aria-hidden="true">
          <div className="h-5 w-11/12 rounded bg-muted" />
          <div className="h-5 w-10/12 rounded bg-muted" />
          <div className="h-5 w-7/12 rounded bg-muted" />
        </div>
      </div>
    )
  }

  if (request.status === 'limit') {
    return (
      <div role="alert" className="rounded-lg border border-border bg-card p-6 md:p-8">
        <p className="leading-relaxed">{request.message}</p>
        <button
          type="button"
          onClick={onUseOwnKey}
          className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Use your own key
        </button>
      </div>
    )
  }

  if (request.status === 'error') {
    return (
      <div role="alert" className="rounded-lg border border-destructive bg-card p-6 md:p-8">
        <p className="font-medium text-destructive">Something went wrong</p>
        <p className="mt-2 leading-relaxed">{request.message}</p>
      </div>
    )
  }

  if (request.status === 'done') {
    return (
      <article aria-label="Rewritten text" className={panelClass}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-medium text-muted-foreground">Rewrite</h2>
          <div className="flex items-center gap-3">
            <span role="status" className="text-sm text-primary">
              {copiedText === request.text ? 'Copied' : ''}
            </span>
            <button
              type="button"
              onClick={() => copyResult(request.text)}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-foreground"
            >
              Copy text
            </button>
          </div>
        </div>
        <p className="mt-6 whitespace-pre-wrap font-serif text-2xl leading-relaxed">{request.text}</p>
      </article>
    )
  }

  return (
    <div className={panelClass}>
      <p className="text-muted-foreground">Your rewrite will appear here.</p>
    </div>
  )
}
