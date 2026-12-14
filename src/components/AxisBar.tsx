import clsx from 'clsx'
import type { PersonalityAxis } from '../lib/personality'
import { useInView } from '../hooks/useInView'

interface AxisBarProps {
  axis: PersonalityAxis
  delayMs?: number
}

/**
 * MBTI 결과지의 "E 72% - I 28%" 막대와 같은 느낌의 성향 막대 하나.
 * 채워지는 길이는 `axis.leftPercent`(왼쪽 라벨 비중)를 그대로 쓰고,
 * 채우기 애니메이션은 `index.css`의 `.axis-bar-fill`에서
 * `prefers-reduced-motion: no-preference`일 때만 켜진다.
 */
function AxisBar({ axis, delayMs = 0 }: AxisBarProps) {
  const { ref, isVisible } = useInView<HTMLDivElement>()

  return (
    <div ref={ref}>
      <div className="flex items-baseline justify-between text-xs">
        <span className={clsx(axis.dominantSide === 'left' ? 'font-semibold text-ink' : 'text-ink-soft')}>
          {axis.leftLabel}
        </span>
        <span className={clsx(axis.dominantSide === 'right' ? 'font-semibold text-ink' : 'text-ink-soft')}>
          {axis.rightLabel}
        </span>
      </div>
      <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-ink/10">
        <div
          aria-hidden="true"
          className="axis-bar-fill absolute inset-y-0 left-0 rounded-full bg-seal"
          style={{
            width: isVisible ? `${axis.leftPercent}%` : '0%',
            transitionDelay: delayMs ? `${delayMs}ms` : undefined,
          }}
        />
      </div>
      <p className="mt-1 text-right text-[11px] text-gold-dark" aria-hidden="true">
        {axis.dominantLabel} {axis.dominantPercent}%
      </p>
      <span className="sr-only">
        {axis.leftLabel} {axis.leftPercent}%, {axis.rightLabel} {axis.rightPercent}%
      </span>
    </div>
  )
}

export default AxisBar
