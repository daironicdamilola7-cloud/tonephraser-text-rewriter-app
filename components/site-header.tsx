import Link from 'next/link'

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          aria-label="Tonephraser home"
          className="font-serif text-3xl leading-none font-semibold tracking-tight sm:text-4xl"
        >
          <span className="text-[#1a1a1a] dark:text-[#f5f5f4]">Tone</span>
          <em className="text-[#B23A2E] italic dark:text-[#E0574A]">phraser</em>
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-6 text-sm font-medium">
            <li>
              <Link href="/rewrite" className="hover:text-primary">
                Rewrite
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-primary">
                Pricing
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
