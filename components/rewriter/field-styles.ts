import { cn } from '@/lib/utils'

export const panelClass = 'flex flex-1 flex-col gap-3'

export const panelHeaderClass = 'flex min-h-11 items-center justify-between gap-4'

export const panelFooterClass = 'flex min-h-10 items-center'

export const fieldClass = cn(
  'w-full rounded-md border border-border bg-card p-4 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  'min-h-80 resize-none',
)
