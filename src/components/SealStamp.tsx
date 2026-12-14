import clsx from 'clsx'

interface SealStampProps {
  /** Single hanja glyph shown inside the seal. Ignored when `glyphs` is given. */
  glyph?: string
  /** 2 or 4 hanja glyphs, arranged in a grid like a real square 인장 (e.g. 鑑定之印). */
  glyphs?: string[]
  size?: number
  animated?: boolean
  className?: string
}

/** A small vermillion seal mark (낙관), the one sharp color accent in the UI. */
function SealStamp({ glyph = '鑑', glyphs, size = 44, animated = false, className }: SealStampProps) {
  const characters = glyphs && glyphs.length > 0 ? glyphs : [glyph]
  const isGrid = characters.length > 1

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
      {isGrid ? (
        <span
          className="grid grid-cols-2 place-items-center font-serif"
          style={{ width: size * 0.74, height: size * 0.74, fontSize: size * 0.26, lineHeight: 1 }}
        >
          {characters.slice(0, 4).map((character, index) => (
            <span key={`${character}-${index}`}>{character}</span>
          ))}
        </span>
      ) : (
        <span className="font-serif" style={{ fontSize: size * 0.52, lineHeight: 1 }}>
          {characters[0]}
        </span>
      )}
    </div>
  )
}

export default SealStamp
