'use client'

import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { fieldClass, panelClass, panelFooterClass, panelHeaderClass } from './field-styles'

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

  const isDone = request.status === 'done'
  const isCopied = request.status === 'done' && copiedText === request.text

  return (
    <div className={panelClass}>
      <div className={panelHeaderClass}>
        <h2 className="text-sm font-medium text-muted-foreground">Rewrite</h2>
        {request.status === 'done' && (
          <div className="flex items-center gap-3">
            <span role="status" className="text-sm text-primary">
              {isCopied ? 'Copied' : ''}
            </span>
            <button
              type="button"
              onClick={() => copyResult(request.text)}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-foreground"
            >
              Copy text
            </button>
          </div>
        )}
      </div>

      <div
        aria-label={isDone ? 'Rewritten text' : undefined}
        className={cn(fieldClass, 'flex-1 whitespace-pre-wrap')}
      >
        <ResultBody request={request} onUseOwnKey={onUseOwnKey} />
      </div>

      <div className={panelFooterClass} />
    </div>
  )
}

type ResultBodyProps = {
  request: RewriteRequest
  onUseOwnKey: () => void
}

function ResultBody({ request, onUseOwnKey }: ResultBodyProps): ReactNode {
  if (request.status === 'loading') {
    return (
      <div role="status" aria-live="polite">
        <p className="text-muted-foreground">Rewriting…</p>
        <div className="mt-4 flex flex-col gap-3 motion-safe:animate-pulse" aria-hidden="true">
          <div className="h-5 w-11/12 rounded bg-muted" />
          <div className="h-5 w-10/12 rounded bg-muted" />
          <div className="h-5 w-7/12 rounded bg-muted" />
        </div>
      </div>
    )
  }

  if (request.status === 'limit') {
    return (
      <div role="alert">
        <p className="leading-relaxed">{request.message}</p>
        <button
          type="button"
          onClick={onUseOwnKey}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Use your own key
        </button>
      </div>
    )
  }

  if (request.status === 'error') {
    return (
      <div role="alert">
        <p className="font-medium text-destructive">Something went wrong</p>
        <p className="mt-2 leading-relaxed">{request.message}</p>
      </div>
    )
  }

  if (request.status === 'done') {
    return request.text
  }

  return <p className="text-muted-foreground">Your rewrite will appear here.</p>
}
