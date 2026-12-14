import clsx from 'clsx'

interface SealStampProps {
  /** Single hanja glyph shown inside the seal. */
  glyph?: string
  size?: number
  animated?: boolean
  className?: string
}

/** A small vermillion seal mark (낙관), the one sharp color accent in the UI. */
function SealStamp({ glyph = '鑑', size = 44, animated = false, className }: SealStampProps) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'relative grid shrink-0 place-items-center rounded-[3px] bg-seal text-paper',
        animated && 'seal-stamp-in',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-[3px] rounded-[2px] border border-paper/70"
        style={{ borderWidth: Math.max(1, size * 0.03) }}
      />
      <span className="font-serif" style={{ fontSize: size * 0.52, lineHeight: 1 }}>
        {glyph}
      </span>
    </div>
  )
}

export default SealStamp
