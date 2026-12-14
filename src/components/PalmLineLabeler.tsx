import type { PointerEvent } from 'react'
import type { PalmLineKey, PalmLinePrediction, PalmPoint } from '../types'

const lineOrder: PalmLineKey[] = ['heart', 'head', 'life', 'fate']

const lineMeta: Record<PalmLineKey, { label: string; color: string }> = {
  heart: { label: '감정선', color: 'rgba(248, 215, 123, 0.48)' },
  head: { label: '두뇌선', color: 'rgba(246, 239, 225, 0.48)' },
  life: { label: '생명선', color: 'rgba(217, 234, 211, 0.46)' },
  fate: { label: '운명선', color: 'rgba(248, 180, 162, 0.46)' },
}

interface PalmLineLabelerProps {
  activeLine: PalmLineKey
  value: PalmLinePrediction | null
  onChange: (prediction: PalmLinePrediction | null) => void
  onActiveLineChange: (line: PalmLineKey) => void
}

function toPath(points: PalmPoint[]) {
  if (points.length === 0) {
    return ''
  }

  if (points.length < 4) {
    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(' ')
  }

  return `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} C${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)} ${points[2].x.toFixed(1)} ${points[2].y.toFixed(1)} ${points[3].x.toFixed(1)} ${points[3].y.toFixed(1)}`
}

function PalmLineLabeler({
  activeLine,
  value,
  onChange,
  onActiveLineChange,
}: PalmLineLabelerProps) {
  const lines = value?.lines ?? {}

  const updateLine = (line: PalmLineKey, points: PalmPoint[]) => {
    onChange({
      source: 'manual-label',
      lines: {
        ...lines,
        [line]: points,
      },
    })
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const point = {
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
    }
    const currentPoints = lines[activeLine] ?? []
    const nextPoints = currentPoints.length >= 4 ? [point] : [...currentPoints, point]

    updateLine(activeLine, nextPoints)
  }

  return (
    <div className="absolute inset-4 rounded-xl">
      <div
        className="absolute inset-0 cursor-crosshair rounded-xl ring-2 ring-gold/70"
        onPointerDown={handlePointerDown}
        role="button"
        tabIndex={0}
        aria-label="손금 라벨 좌표 찍기"
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {lineOrder.map((line) => {
            const points = lines[line] ?? []
            const isComplete = points.length === 4

            return (
              <g key={line}>
                <path
                  key={`${line}-${points.length}`}
                  d={toPath(points)}
                  pathLength={isComplete ? 1 : undefined}
                  fill="none"
                  stroke={lineMeta[line].color}
                  strokeWidth={line === activeLine ? 1 : 0.75}
                  strokeLinecap="round"
                  strokeDasharray={isComplete ? 1 : '2 2'}
                  strokeDashoffset={isComplete ? 1 : undefined}
                  className={isComplete ? 'brush-draw' : undefined}
                />
                {points.map((point, index) => (
                  <circle
                    key={`${line}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r={line === activeLine ? 1.35 : 1}
                    fill={lineMeta[line].color}
                    stroke="#0b0907"
                    strokeWidth="0.35"
                    className="point-snap-in"
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  />
                ))}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="absolute left-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2">
        {lineOrder.map((line) => (
          <button
            key={line}
            type="button"
            className={`min-h-11 rounded-full border px-3.5 text-xs font-semibold shadow-sm transition active:scale-[0.97] ${
              activeLine === line
                ? 'border-gold bg-black text-ivory'
                : 'border-ivory/65 bg-black/58 text-ivory hover:bg-black/78'
            }`}
            onClick={() => onActiveLineChange(line)}
          >
            {lineMeta[line].label} {lines[line]?.length ?? 0}/4
          </button>
        ))}
      </div>
    </div>
  )
}

export default PalmLineLabeler
