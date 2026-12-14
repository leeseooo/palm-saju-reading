import type { ReactNode } from 'react'

interface SectionHeaderProps {
  eyebrow: string
  title: string
  description?: ReactNode
}

function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <div className="mb-8 max-w-3xl">
      <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-serif text-3xl text-ink sm:text-4xl">
        {title}
        <span className="font-sans text-sm font-normal tracking-[0.15em] text-gold-dark" aria-hidden="true">
          {eyebrow}
        </span>
      </h2>
      {description ? (
        <p className="mt-3 max-w-2xl leading-7 text-ink-soft">{description}</p>
      ) : null}
    </div>
  )
}

export default SectionHeader
