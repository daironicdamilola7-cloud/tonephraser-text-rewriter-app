'use client'

import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { parseRewriteInput, type RewriteInput } from '@/lib/rewrite-input'
import { LIMITS, type Tone } from '@/lib/tones'
import { cn } from '@/lib/utils'
import { fieldClass, panelClass, panelFooterClass, panelHeaderClass } from './field-styles'
import { TonePicker } from './tone-picker'

type RewriteFormProps = {
  onSubmit: (input: RewriteInput) => void
  isLoading: boolean
  disabledReason?: string
  quotaNote?: string
  children: ReactNode
}

export function RewriteForm({ onSubmit, isLoading, disabledReason, quotaNote, children }: RewriteFormProps) {
  const [text, setText] = useState('')
  const [tone, setTone] = useState<Tone>('professional')
  const [matchVoice, setMatchVoice] = useState(false)
  const [voiceSample, setVoiceSample] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const textId = useId()
  const voiceToggleId = useId()
  const voiceId = useId()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (matchVoice && !voiceSample.trim()) {
      setValidationError('Paste a writing sample, or turn off Match my voice.')
      return
    }

    const parsed = parseRewriteInput({ text, tone, voiceSample: matchVoice ? voiceSample : undefined })
    if (!parsed.ok) {
      setValidationError(parsed.message)
      return
    }

    setValidationError(null)
    onSubmit(parsed.value)
  }

  const submitDisabled = isLoading || Boolean(disabledReason)

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <TonePicker value={tone} onChange={setTone} />

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <input
              id={voiceToggleId}
              type="checkbox"
              checked={matchVoice}
              onChange={(event) => setMatchVoice(event.target.checked)}
              className="size-4 accent-primary"
            />
            <label htmlFor={voiceToggleId} className="text-sm font-medium">
              Match my voice
            </label>
          </div>
          {matchVoice && (
            <div className="flex flex-col gap-2">
              <label htmlFor={voiceId} className="text-sm text-muted-foreground">
                Paste a paragraph or two you wrote
              </label>
              <textarea
                id={voiceId}
                value={voiceSample}
                onChange={(event) => setVoiceSample(event.target.value)}
                maxLength={LIMITS.voiceMax}
                rows={5}
                placeholder="Sentence length, word choice and punctuation habits get copied."
                className={fieldClass}
              />
              <p className="self-end text-xs text-muted-foreground tabular-nums">
                {voiceSample.length} / {LIMITS.voiceMax}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-stretch">
        <div className={panelClass}>
          <div className={panelHeaderClass}>
            <label htmlFor={textId} className="text-sm font-medium">
              Text to rewrite
            </label>
            <p className="text-xs text-muted-foreground tabular-nums">
              {text.length} / {LIMITS.textMax}
            </p>
          </div>
          <textarea
            id={textId}
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={LIMITS.textMax}
            rows={9}
            placeholder="Paste a draft, a paragraph or a full email."
            className={cn(fieldClass, 'flex-1')}
          />
          <div className={panelFooterClass} />
        </div>

        {children}
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        {disabledReason && <p className="text-sm text-muted-foreground">{disabledReason}</p>}
        {validationError && (
          <p role="alert" className="text-sm text-destructive">
            {validationError}
          </p>
        )}
        <button
          type="submit"
          disabled={submitDisabled}
          aria-busy={isLoading}
          className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Rewriting…' : 'Rewrite'}
        </button>
        {quotaNote && <p className="text-sm text-muted-foreground">{quotaNote}</p>}
      </div>
    </form>
  )
}
