'use client'

import { useId, useState, type FormEvent } from 'react'
import { parseRewriteInput, type RewriteInput } from '@/lib/rewrite-input'
import { LIMITS, type Tone } from '@/lib/tones'
import { cn } from '@/lib/utils'
import { TonePicker } from './tone-picker'

const fieldClass =
  'w-full resize-y rounded-md border border-border bg-card px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

type RewriteFormProps = {
  onSubmit: (input: RewriteInput) => void
  isLoading: boolean
  disabledReason?: string
  quotaNote?: string
}

export function RewriteForm({ onSubmit, isLoading, disabledReason, quotaNote }: RewriteFormProps) {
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
      <div className="flex flex-col gap-2">
        <label htmlFor={textId} className="text-sm font-medium">
          Text to rewrite
        </label>
        <textarea
          id={textId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={LIMITS.textMax}
          rows={9}
          placeholder="Paste a draft, a paragraph or a full email."
          className={fieldClass}
        />
        <p className="self-end text-xs text-muted-foreground tabular-nums">
          {text.length} / {LIMITS.textMax}
        </p>
      </div>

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
              className={cn(fieldClass, 'text-sm')}
            />
            <p className="self-end text-xs text-muted-foreground tabular-nums">
              {voiceSample.length} / {LIMITS.voiceMax}
            </p>
          </div>
        )}
      </div>

      {disabledReason && <p className="text-sm text-muted-foreground">{disabledReason}</p>}
      {validationError && (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={submitDisabled}
          aria-busy={isLoading}
          className="rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? 'Rewriting…' : 'Rewrite'}
        </button>
        {quotaNote && <p className="mt-3 text-sm text-muted-foreground">{quotaNote}</p>}
      </div>
    </form>
  )
}
