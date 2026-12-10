'use client'

import { useState } from 'react'
import { rewriteWithOwnKey } from '@/lib/byok'
import { DemoLimitError, rewriteViaDemo } from '@/lib/demo'
import type { RewriteInput } from '@/lib/rewrite-input'
import { TIERS, type AccessMode } from '@/lib/tiers'
import { DEFAULT_MODEL, type ModelId } from '@/lib/tones'
import { useStoredKey } from '@/lib/use-stored-key'
import { ByokPanel } from './byok-panel'
import { ModeSwitch } from './mode-switch'
import { ProPanel } from './pro-panel'
import { ResultPanel, type RewriteRequest } from './result-panel'
import { RewriteForm } from './rewrite-form'

const GENERIC_ERROR = 'Rewriting failed. Please try again.'

type RewriterProps = {
  initialMode: AccessMode
}

export function Rewriter({ initialMode }: RewriterProps) {
  const [mode, setMode] = useState<AccessMode>(initialMode)
  const [model, setModel] = useState<ModelId>(DEFAULT_MODEL)
  const [request, setRequest] = useState<RewriteRequest>({ status: 'idle' })
  const storedKey = useStoredKey()

  const activeTier = TIERS.find((tier) => tier.id === mode)
  const needsKey = mode === 'byok' && !storedKey

  function changeMode(nextMode: AccessMode) {
    setMode(nextMode)
    setRequest({ status: 'idle' })
  }

  async function handleRewrite(input: RewriteInput) {
    setRequest({ status: 'loading' })
    try {
      const text =
        mode === 'byok'
          ? await rewriteWithOwnKey({ ...input, key: storedKey ?? '', model })
          : await rewriteViaDemo(input)
      setRequest({ status: 'done', text })
    } catch (error) {
      if (error instanceof DemoLimitError) {
        setRequest({ status: 'limit', message: error.message })
        return
      }
      setRequest({ status: 'error', message: error instanceof Error ? error.message : GENERIC_ERROR })
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
      <section aria-labelledby="workspace-heading" className="flex flex-col gap-6">
        <h2 id="workspace-heading" className="sr-only">
          Rewrite workspace
        </h2>
        <ModeSwitch value={mode} onChange={changeMode} />
        {activeTier && <p className="text-sm leading-relaxed text-muted-foreground">{activeTier.summary}</p>}
        {mode === 'byok' && <ByokPanel model={model} onModelChange={setModel} />}
        {mode === 'pro' ? (
          <ProPanel />
        ) : (
          <RewriteForm
            onSubmit={handleRewrite}
            isLoading={request.status === 'loading'}
            disabledReason={needsKey ? 'Save your API key above to start rewriting.' : undefined}
          />
        )}
      </section>

      {mode !== 'pro' && (
        <section aria-label="Result" className="lg:sticky lg:top-8 lg:self-start">
          <ResultPanel request={request} onUseOwnKey={() => changeMode('byok')} />
        </section>
      )}
    </div>
  )
}
