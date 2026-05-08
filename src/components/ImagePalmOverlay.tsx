import type {
  OverlayVariant,
  PalmLineCalibration,
  PalmLineKey,
  PalmLinePrediction,
  PalmPoint,
} from '../types'

type PalmLineSet = Record<PalmLineKey, PalmPoint[]>

const lineSets: Record<OverlayVariant, PalmLineSet> = {
  longLife: {
    heart: [{ x: 25, y: 43 }, { x: 39, y: 35 }, { x: 56, y: 35 }, { x: 76, y: 39 }],
    head: [{ x: 24, y: 54 }, { x: 41, y: 50 }, { x: 58, y: 53 }, { x: 77, y: 62 }],
    life: [{ x: 40, y: 76 }, { x: 25, y: 63 }, { x: 23, y: 43 }, { x: 38, y: 30 }],
    fate: [{ x: 55, y: 79 }, { x: 54, y: 63 }, { x: 55, y: 48 }, { x: 58, y: 34 }],
  },
  lateBloom: {
    heart: [{ x: 23, y: 42 }, { x: 38, y: 39 }, { x: 54, y: 37 }, { x: 78, y: 42 }],
    head: [{ x: 26, y: 56 }, { x: 45, y: 49 }, { x: 62, y: 51 }, { x: 79, y: 58 }],
    life: [{ x: 41, y: 78 }, { x: 29, y: 65 }, { x: 26, y: 48 }, { x: 37, y: 31 }],
    fate: [{ x: 58, y: 82 }, { x: 56, y: 67 }, { x: 58, y: 53 }, { x: 63, y: 38 }],
  },
  reversal: {
    heart: [{ x: 22, y: 44 }, { x: 36, y: 34 }, { x: 57, y: 36 }, { x: 80, y: 45 }],
    head: [{ x: 25, y: 58 }, { x: 43, y: 55 }, { x: 62, y: 56 }, { x: 78, y: 67 }],
    life: [{ x: 39, y: 80 }, { x: 23, y: 64 }, { x: 22, y: 43 }, { x: 41, y: 29 }],
    fate: [{ x: 54, y: 82 }, { x: 53, y: 62 }, { x: 57, y: 48 }, { x: 55, y: 32 }],
  },
}

const labelPositions = {
  heart: { label: '감정선', tone: 'gold' },
  head: { label: '지능선', tone: 'paper' },
  life: { label: '생명선', tone: 'paper' },
  fate: { label: '운명선', tone: 'gold' },
}

const lineOrder: PalmLineKey[] = ['heart', 'head', 'life', 'fate']

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function adjustPoint(point: PalmPoint, calibration: PalmLineCalibration) {
  const curveBoost = 1 + calibration.edgeWeight * 0.12
  return {
    x: clamp(50 + (point.x - 50) * calibration.scaleX + calibration.shiftX, 3, 97),
    y: clamp(55 + (point.y - 55) * calibration.scaleY * curveBoost + calibration.shiftY, 3, 97),
  }
}

function toPath(points: PalmPoint[], calibration: PalmLineCalibration) {
  const adjusted = points.map((point) => adjustPoint(point, calibration))

  return `M${adjusted[0].x.toFixed(1)} ${adjusted[0].y.toFixed(1)} C${adjusted[1].x.toFixed(1)} ${adjusted[1].y.toFixed(1)} ${adjusted[2].x.toFixed(1)} ${adjusted[2].y.toFixed(1)} ${adjusted[3].x.toFixed(1)} ${adjusted[3].y.toFixed(1)}`
}

interface ImagePalmOverlayProps {
  variant?: OverlayVariant
  calibration?: Partial<PalmLineCalibration>
  prediction?: PalmLinePrediction | null
}

function ImagePalmOverlay({ variant = 'longLife', calibration, prediction }: ImagePalmOverlayProps) {
  const fallbackLines = lineSets[variant] ?? lineSets.longLife
  const lines = {
    heart: prediction?.lines.heart?.length === 4 ? prediction.lines.heart : fallbackLines.heart,
    head: prediction?.lines.head?.length === 4 ? prediction.lines.head : fallbackLines.head,
    life: prediction?.lines.life?.length === 4 ? prediction.lines.life : fallbackLines.life,
    fate: prediction?.lines.fate?.length === 4 ? prediction.lines.fate : fallbackLines.fate,
  }
  const mappedCalibration = {
    scaleX: calibration?.scaleX ?? 1,
    scaleY: calibration?.scaleY ?? 1,
    shiftX: calibration?.shiftX ?? 0,
    shiftY: calibration?.shiftY ?? 0,
    edgeWeight: calibration?.edgeWeight ?? 0,
  }

  return (
    <div className="pointer-events-none absolute inset-4 overflow-hidden rounded-xl">
      <div className="absolute inset-0 bg-black/10 mix-blend-multiply" />
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path d={toPath(lines.heart, mappedCalibration)} fill="none" stroke="#f8d77b" strokeWidth="1.2" strokeLinecap="round" />
        <path d={toPath(lines.head, mappedCalibration)} fill="none" stroke="#f6efe1" strokeWidth="1" strokeLinecap="round" />
        <path d={toPath(lines.life, mappedCalibration)} fill="none" stroke="#f6efe1" strokeWidth="1.1" strokeLinecap="round" />
        <path d={toPath(lines.fate, mappedCalibration)} fill="none" stroke="#f8d77b" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
      {lineOrder.map((key) => {
        const item = labelPositions[key]

        return (
          <div
            key={key}
            className="absolute rounded-full border bg-black/72 px-2 py-1 text-[11px] font-semibold text-ivory"
            style={{
              left: `${clamp(lines[key][3].x + 1, 4, 84)}%`,
              top: `${clamp(lines[key][3].y - 5, 4, 88)}%`,
              borderColor: item.tone === 'gold' ? 'rgba(176, 138, 60, 0.7)' : 'rgba(246, 240, 227, 0.7)',
            }}
          >
            {item.label}
          </div>
        )
      })}
    </div>
  )
}

export default ImagePalmOverlay
