import type { OverlayVariant, PalmLineCalibration } from '../types'

type PalmLineKey = 'heart' | 'head' | 'life' | 'fate'
type PalmLineSet = Record<PalmLineKey, number[]>

const lineSets: Record<OverlayVariant, PalmLineSet> = {
  longLife: {
    heart: [25, 43, 39, 35, 56, 35, 76, 39],
    head: [24, 54, 41, 50, 58, 53, 77, 62],
    life: [40, 76, 25, 63, 23, 43, 38, 30],
    fate: [55, 79, 54, 63, 55, 48, 58, 34],
  },
  lateBloom: {
    heart: [23, 42, 38, 39, 54, 37, 78, 42],
    head: [26, 56, 45, 49, 62, 51, 79, 58],
    life: [41, 78, 29, 65, 26, 48, 37, 31],
    fate: [58, 82, 56, 67, 58, 53, 63, 38],
  },
  reversal: {
    heart: [22, 44, 36, 34, 57, 36, 80, 45],
    head: [25, 58, 43, 55, 62, 56, 78, 67],
    life: [39, 80, 23, 64, 22, 43, 41, 29],
    fate: [54, 82, 53, 62, 57, 48, 55, 32],
  },
}

const labelPositions = {
  heart: { left: 74, top: 34, label: '감정선', tone: 'gold' },
  head: { left: 72, top: 56, label: '지능선', tone: 'paper' },
  life: { left: 12, top: 70, label: '생명선', tone: 'paper' },
  fate: { left: 55, top: 76, label: '운명선', tone: 'gold' },
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function toPath(points: number[], calibration: PalmLineCalibration) {
  const curveBoost = 1 + calibration.edgeWeight * 0.12
  const adjusted = points.map((point, index) => {
    const isX = index % 2 === 0
    const center = isX ? 50 : 55
    const scale = isX ? calibration.scaleX : calibration.scaleY
    const shift = isX ? calibration.shiftX : calibration.shiftY
    const curve = isX ? 1 : curveBoost

    return clamp(center + (point - center) * scale * curve + shift, 3, 97).toFixed(1)
  })

  return `M${adjusted[0]} ${adjusted[1]} C${adjusted[2]} ${adjusted[3]} ${adjusted[4]} ${adjusted[5]} ${adjusted[6]} ${adjusted[7]}`
}

interface ImagePalmOverlayProps {
  variant?: OverlayVariant
  calibration?: Partial<PalmLineCalibration>
}

function ImagePalmOverlay({ variant = 'longLife', calibration }: ImagePalmOverlayProps) {
  const lines = lineSets[variant] ?? lineSets.longLife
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
      {Object.entries(labelPositions).map(([key, item]) => (
        <div
          key={key}
          className="absolute rounded-full border bg-black/72 px-2 py-1 text-[11px] font-semibold text-ivory"
          style={{
            left: `${clamp(item.left + mappedCalibration.shiftX, 4, 84)}%`,
            top: `${clamp(item.top + mappedCalibration.shiftY, 4, 88)}%`,
            borderColor: item.tone === 'gold' ? 'rgba(176, 138, 60, 0.7)' : 'rgba(246, 240, 227, 0.7)',
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  )
}

export default ImagePalmOverlay
