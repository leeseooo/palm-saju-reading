import type {
  LineCurvatureCategory,
  LineLengthCategory,
  PalmLineFeature,
  PalmLineFeatureSet,
  PalmLineKey,
  PalmLinePoints,
  PalmPoint,
} from '../../types'

function distance(a: PalmPoint, b: PalmPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** Total length of the traced polyline (sum of segment distances), in percent-space units. */
function polylineLength(points: PalmPoint[]): number {
  let total = 0
  for (let i = 1; i < points.length; i += 1) {
    total += distance(points[i - 1], points[i])
  }
  return total
}

/**
 * Curvature proxy: average perpendicular distance of the interior points from
 * the straight chord (first point -> last point), normalized by the chord
 * length. 0 means dead straight; higher means the traced line bows or wiggles.
 */
function curvatureScore(points: PalmPoint[]): number {
  const start = points[0]
  const end = points[points.length - 1]
  const chordLength = distance(start, end)
  if (chordLength === 0) return 0

  const interior = points.slice(1, -1)
  if (interior.length === 0) return 0

  const dx = end.x - start.x
  const dy = end.y - start.y

  const totalDeviation = interior.reduce((sum, point) => {
    // Perpendicular distance from `point` to the line through start/end.
    const cross = Math.abs(dx * (start.y - point.y) - (start.x - point.x) * dy)
    return sum + cross / chordLength
  }, 0)

  return totalDeviation / interior.length / chordLength
}

function categorizeLength(length: number): LineLengthCategory {
  if (length < 28) return 'short'
  if (length < 45) return 'medium'
  return 'long'
}

function categorizeCurvature(curvature: number): LineCurvatureCategory {
  if (curvature < 0.012) return 'straight'
  if (curvature < 0.03) return 'curved'
  return 'wavy'
}

function buildFeature(points: PalmPoint[]): PalmLineFeature {
  const length = polylineLength(points)
  const curvature = curvatureScore(points)

  return {
    length: Number(length.toFixed(2)),
    curvature: Number(curvature.toFixed(4)),
    lengthCategory: categorizeLength(length),
    curvatureCategory: categorizeCurvature(curvature),
  }
}

const TRACED_LINE_KEYS: PalmLineKey[] = ['heart', 'head', 'life', 'fate']

function isComplete(points: PalmPoint[] | undefined): points is PalmPoint[] {
  return Array.isArray(points) && points.length === 4
}

/** How close (in percent-space) the two traced lines' start points need to be to count as "joined". */
const JOINED_THRESHOLD_PERCENT = 6

export function computePalmLineFeatures(lines: Partial<PalmLinePoints>): PalmLineFeatureSet {
  const heartPoints = lines.heart
  const headPoints = lines.head
  const lifePoints = lines.life
  const fatePoints = lines.fate

  const linesTracedCount = TRACED_LINE_KEYS.filter((key) => isComplete(lines[key])).length

  const headLifeJoined =
    isComplete(headPoints) && isComplete(lifePoints)
      ? distance(headPoints[0], lifePoints[0]) <= JOINED_THRESHOLD_PERCENT
      : false

  return {
    heart: isComplete(heartPoints) ? buildFeature(heartPoints) : null,
    head: isComplete(headPoints) ? buildFeature(headPoints) : null,
    life: isComplete(lifePoints) ? buildFeature(lifePoints) : null,
    fate: isComplete(fatePoints) ? buildFeature(fatePoints) : null,
    headLifeJoined,
    fatePresent: isComplete(fatePoints),
    linesTracedCount,
  }
}
