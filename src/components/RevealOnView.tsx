import type { ReactNode } from 'react'
import clsx from 'clsx'
import { useInView } from '../hooks/useInView'

interface RevealOnViewProps {
  children: ReactNode
  className?: string
  delayMs?: number
}

/** Fades/rises a block in as it scrolls into view. No-op under prefers-reduced-motion (see index.css). */
function RevealOnView({ children, className, delayMs = 0 }: RevealOnViewProps) {
  const { ref, isVisible } = useInView<HTMLDivElement>()

  return (
    <div
      ref={ref}
      className={clsx('reveal-on-view', isVisible && 'is-visible', className)}
      style={isVisible && delayMs ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  )
}

export default RevealOnView
