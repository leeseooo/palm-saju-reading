import clsx from 'clsx'
import type { CardProps } from '../types'

function Card({ children, className }: CardProps) {
  return (
    <article
      className={clsx(
        'rounded-2xl border border-ink/10 bg-paper/82 p-6 backdrop-blur-sm',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]',
        className,
      )}
    >
      {children}
    </article>
  )
}

export default Card
