import type { HandFeatures, Handedness, HandType, Landmark } from '../../types'

// MediaPipe HandLandmarker landmark indices (21 points per hand).
// https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker
const WRIST = 0
const THUMB_CMC = 1
const THUMB_TIP = 4
const INDEX_MCP = 5
const INDEX_TIP = 8
const MIDDLE_MCP = 9
const MIDDLE_TIP = 12
const RING_MCP = 13
const RING_TIP = 16
const PINKY_MCP = 17

function distance(a: Landmark, b: Landmark): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

function angleBetweenDeg(origin: Landmark, a: Landmark, b: Landmark): number {
  const v1 = { x: a.x - origin.x, y: a.y - origin.y }
  const v2 = { x: b.x - origin.x, y: b.y - origin.y }
  const dot = v1.x * v2.x + v1.y * v2.y
  const mag1 = Math.hypot(v1.x, v1.y)
  const mag2 = Math.hypot(v2.x, v2.y)
  if (mag1 === 0 || mag2 === 0) return 0

  const cos = Math.min(1, Math.max(-1, dot / (mag1 * mag2)))
  return (Math.acos(cos) * 180) / Math.PI
}

/**
 * Classic western palmistry splits hands into 4 shapes (Earth / Air / Fire /
 * Water) from two ratios: palm width-to-length, and finger-to-palm length.
 * We reuse that 4-way split and flavor each shape with an 오행 label, as the
 * brief allows ("4 classic hand types 목/화/토/금/수 or earth/air/fire/water
 * mapping"). 목(wood) is intentionally not used here — a hand "shape" axis
 * only has 4 classic buckets; wood-flavored text still shows up through the
 * saju day-master axis elsewhere in the reading.
 */
function classifyHandType(palmRatio: number, fingerToPalmRatio: number): HandType {
  const squarePalm = palmRatio >= 0.82
  const longFingers = fingerToPalmRatio >= 0.78

  if (squarePalm && !longFingers) return 'earth' // 토형: 넓고 짧은 손
  if (squarePalm && longFingers) return 'air' // 금형: 각지고 손가락이 긴 손
  if (!squarePalm && !longFingers) return 'fire' // 화형: 길쭉하고 손가락이 짧은 손
  return 'water' // 수형: 길고 손가락도 긴 손
}

/**
 * Computes light, honest palm-shape features from 21 normalized hand
 * landmarks. This is intentionally simple geometry (ratios + one angle) —
 * not a medical or scientific measurement, just enough signal to make the
 * "hand type" axis of the reading vary meaningfully with the photo.
 */
export function computeHandFeatures(landmarks: Landmark[], handedness: Handedness): HandFeatures {
  if (landmarks.length < 21) {
    throw new Error(`손 랜드마크는 21개가 필요합니다. 받은 개수: ${landmarks.length}`)
  }

  const palmWidth = distance(landmarks[INDEX_MCP], landmarks[PINKY_MCP])
  const palmLength = distance(landmarks[WRIST], landmarks[MIDDLE_MCP])
  const palmRatio = palmLength === 0 ? 0 : palmWidth / palmLength

  const indexLength = distance(landmarks[INDEX_MCP], landmarks[INDEX_TIP])
  const ringLength = distance(landmarks[RING_MCP], landmarks[RING_TIP])
  const indexRingRatio = ringLength === 0 ? 1 : indexLength / ringLength

  let fingerDominance: HandFeatures['fingerDominance'] = 'balanced'
  if (indexRingRatio >= 1.03) fingerDominance = 'index'
  else if (indexRingRatio <= 0.97) fingerDominance = 'ring'

  const middleLength = distance(landmarks[MIDDLE_MCP], landmarks[MIDDLE_TIP])
  const fingerToPalmRatio = palmLength === 0 ? 0 : middleLength / palmLength

  const thumbSpreadDeg = angleBetweenDeg(landmarks[THUMB_CMC], landmarks[THUMB_TIP], landmarks[INDEX_MCP])
  let thumbOpenness: HandFeatures['thumbOpenness'] = 'balanced'
  if (thumbSpreadDeg >= 42) thumbOpenness = 'open'
  else if (thumbSpreadDeg <= 24) thumbOpenness = 'narrow'

  return {
    handedness,
    palmRatio: Number(palmRatio.toFixed(4)),
    handType: classifyHandType(palmRatio, fingerToPalmRatio),
    indexRingRatio: Number(indexRingRatio.toFixed(4)),
    fingerDominance,
    thumbSpreadDeg: Number(thumbSpreadDeg.toFixed(2)),
    thumbOpenness,
  }
}

export const HAND_TYPE_LABELS: Record<HandType, string> = {
  earth: '토형(土形) 손: 넓고 단단한 손바닥',
  air: '금형(金形) 손: 각진 손바닥에 긴 손가락',
  fire: '화형(火形) 손: 갸름한 손바닥에 짧은 손가락',
  water: '수형(水形) 손: 길쭉한 손바닥에 긴 손가락',
}
