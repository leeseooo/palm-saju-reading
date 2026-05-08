interface SectionHeaderProps {
  eyebrow: string
  title: string
  description?: string
}

function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl text-ink sm:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-3 leading-7 text-ink-soft">{description}</p>
      ) : null}
    </div>
  )
}

export default SectionHeader
