import { useEffect, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

interface CountUpNumberProps {
  value: number
  start?: boolean
  durationMs?: number
}

/** Counts up to `value` once `start` becomes true. Renders the final value immediately if motion is reduced. */
function CountUpNumber({ value, start = true, durationMs = 700 }: CountUpNumberProps) {
  const reducedMotion = useReducedMotion()
  const shouldAnimate = start && !reducedMotion
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!shouldAnimate) return undefined

    let frame: number
    const startTime = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * value))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, shouldAnimate, durationMs])

  return <>{shouldAnimate ? display : value}</>
}

export default CountUpNumber
