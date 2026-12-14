import { describe, expect, it } from 'vitest'
import { computeHandFeatures } from './handFeatures'
import type { Landmark } from '../../types'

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

function buildLandmarks(overrides: Partial<Record<number, Landmark>>): Landmark[] {
  const landmarks: Landmark[] = Array.from({ length: 21 }, () => ({ x: 0, y: 0 }))
  Object.entries(overrides).forEach(([index, point]) => {
    if (point) landmarks[Number(index)] = point
  })
  return landmarks
}

/** Builds a palm with a given width (W), length (L) and middle-finger length (F). */
function buildPalm(width: number, length: number, fingerLength: number) {
  return buildLandmarks({
    [WRIST]: { x: 0, y: 0 },
    [MIDDLE_MCP]: { x: 0, y: length },
    [INDEX_MCP]: { x: -width / 2, y: length },
    [PINKY_MCP]: { x: width / 2, y: length },
    [MIDDLE_TIP]: { x: 0, y: length + fingerLength },
    [INDEX_TIP]: { x: -width / 2, y: length + 6 },
    [RING_MCP]: { x: width / 4, y: length },
    [RING_TIP]: { x: width / 4, y: length + 6 },
    [THUMB_CMC]: { x: -width / 2, y: length * 0.8 },
    [THUMB_TIP]: { x: -width / 2 - 3, y: length * 0.8 - 3 },
  })
}

describe('computeHandFeatures hand type classification', () => {
  it('classifies a square palm with short fingers as earth (토형)', () => {
    const result = computeHandFeatures(buildPalm(10, 10, 6), 'right')
    expect(result.handType).toBe('earth')
  })

  it('classifies a square palm with long fingers as air (금형)', () => {
    const result = computeHandFeatures(buildPalm(10, 10, 9), 'right')
    expect(result.handType).toBe('air')
  })

  it('classifies a narrow palm with short fingers as fire (화형)', () => {
    const result = computeHandFeatures(buildPalm(6, 10, 6), 'right')
    expect(result.handType).toBe('fire')
  })

  it('classifies a narrow palm with long fingers as water (수형)', () => {
    const result = computeHandFeatures(buildPalm(6, 10, 9), 'right')
    expect(result.handType).toBe('water')
  })

  it('passes handedness through unchanged', () => {
    const result = computeHandFeatures(buildPalm(10, 10, 6), 'left')
    expect(result.handedness).toBe('left')
  })
})

describe('computeHandFeatures finger dominance', () => {
  it('reports index dominance when the index finger is clearly longer than the ring finger', () => {
    const landmarks = buildPalm(10, 10, 7)
    landmarks[INDEX_TIP] = { x: landmarks[INDEX_MCP].x, y: landmarks[INDEX_MCP].y + 8 }
    landmarks[RING_TIP] = { x: landmarks[RING_MCP].x, y: landmarks[RING_MCP].y + 6 }

    const result = computeHandFeatures(landmarks, 'right')
    expect(result.fingerDominance).toBe('index')
    expect(result.indexRingRatio).toBeGreaterThan(1.03)
  })

  it('reports ring dominance when the ring finger is clearly longer than the index finger', () => {
    const landmarks = buildPalm(10, 10, 7)
    landmarks[INDEX_TIP] = { x: landmarks[INDEX_MCP].x, y: landmarks[INDEX_MCP].y + 6 }
    landmarks[RING_TIP] = { x: landmarks[RING_MCP].x, y: landmarks[RING_MCP].y + 8 }

    const result = computeHandFeatures(landmarks, 'right')
    expect(result.fingerDominance).toBe('ring')
    expect(result.indexRingRatio).toBeLessThan(0.97)
  })

  it('reports balanced when index and ring fingers are about the same length', () => {
    const landmarks = buildPalm(10, 10, 7)
    landmarks[INDEX_TIP] = { x: landmarks[INDEX_MCP].x, y: landmarks[INDEX_MCP].y + 7 }
    landmarks[RING_TIP] = { x: landmarks[RING_MCP].x, y: landmarks[RING_MCP].y + 7 }

    const result = computeHandFeatures(landmarks, 'right')
    expect(result.fingerDominance).toBe('balanced')
  })
})

describe('computeHandFeatures thumb spread', () => {
  function withThumbAngle(angleDeg: number) {
    const landmarks = buildPalm(10, 10, 7)
    const radians = (angleDeg * Math.PI) / 180
    landmarks[THUMB_CMC] = { x: 0, y: 0 }
    landmarks[INDEX_MCP] = { x: 10, y: 0 }
    landmarks[THUMB_TIP] = { x: 10 * Math.cos(radians), y: 10 * Math.sin(radians) }
    return landmarks
  }

  it('reports an open thumb for a wide spread angle', () => {
    const result = computeHandFeatures(withThumbAngle(60), 'right')
    expect(result.thumbOpenness).toBe('open')
    expect(result.thumbSpreadDeg).toBeGreaterThanOrEqual(42)
  })

  it('reports a narrow thumb for a tight spread angle', () => {
    const result = computeHandFeatures(withThumbAngle(10), 'right')
    expect(result.thumbOpenness).toBe('narrow')
    expect(result.thumbSpreadDeg).toBeLessThanOrEqual(24)
  })

  it('reports balanced for a mid-range spread angle', () => {
    const result = computeHandFeatures(withThumbAngle(33), 'right')
    expect(result.thumbOpenness).toBe('balanced')
  })
})

describe('computeHandFeatures input validation', () => {
  it('throws when fewer than 21 landmarks are provided', () => {
    expect(() => computeHandFeatures([{ x: 0, y: 0 }], 'right')).toThrow()
  })
})
