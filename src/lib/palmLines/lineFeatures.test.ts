import { describe, expect, it } from 'vitest'
import { computePalmLineFeatures } from './lineFeatures'
import type { PalmLinePoints, PalmPoint } from '../../types'

function straightLine(length: number): PalmPoint[] {
  return [
    { x: 0, y: 0 },
    { x: length / 3, y: 0 },
    { x: (length * 2) / 3, y: 0 },
    { x: length, y: 0 },
  ]
}

function curvedLine(deviation: number): PalmPoint[] {
  return [
    { x: 0, y: 0 },
    { x: 10, y: deviation },
    { x: 20, y: -deviation },
    { x: 30, y: 0 },
  ]
}

describe('computePalmLineFeatures length categories', () => {
  it('categorizes a short line (<28)', () => {
    const result = computePalmLineFeatures({ heart: straightLine(15) })
    expect(result.heart?.lengthCategory).toBe('short')
  })

  it('categorizes a medium line (28-45)', () => {
    const result = computePalmLineFeatures({ heart: straightLine(30) })
    expect(result.heart?.lengthCategory).toBe('medium')
  })

  it('categorizes a long line (>=45)', () => {
    const result = computePalmLineFeatures({ heart: straightLine(60) })
    expect(result.heart?.lengthCategory).toBe('long')
  })
})

describe('computePalmLineFeatures curvature categories', () => {
  it('categorizes a dead-straight line as straight', () => {
    const result = computePalmLineFeatures({ head: straightLine(30) })
    expect(result.head?.curvature).toBe(0)
    expect(result.head?.curvatureCategory).toBe('straight')
  })

  it('categorizes a gently bowed line as curved', () => {
    const result = computePalmLineFeatures({ head: curvedLine(0.6) })
    expect(result.head?.curvatureCategory).toBe('curved')
  })

  it('categorizes a sharply bowed line as wavy', () => {
    const result = computePalmLineFeatures({ head: curvedLine(5) })
    expect(result.head?.curvatureCategory).toBe('wavy')
  })
})

describe('computePalmLineFeatures head/life join detection', () => {
  it('detects joined head and life lines when their start points are close', () => {
    const lines: Partial<PalmLinePoints> = {
      head: [{ x: 20, y: 50 }, { x: 40, y: 48 }, { x: 60, y: 50 }, { x: 80, y: 55 }],
      life: [{ x: 21, y: 51 }, { x: 18, y: 60 }, { x: 20, y: 70 }, { x: 22, y: 80 }],
    }
    expect(computePalmLineFeatures(lines).headLifeJoined).toBe(true)
  })

  it('does not report a join when the start points are far apart', () => {
    const lines: Partial<PalmLinePoints> = {
      head: [{ x: 20, y: 50 }, { x: 40, y: 48 }, { x: 60, y: 50 }, { x: 80, y: 55 }],
      life: [{ x: 40, y: 70 }, { x: 18, y: 60 }, { x: 20, y: 70 }, { x: 22, y: 80 }],
    }
    expect(computePalmLineFeatures(lines).headLifeJoined).toBe(false)
  })

  it('reports no join when either line was not traced', () => {
    const lines: Partial<PalmLinePoints> = {
      head: [{ x: 20, y: 50 }, { x: 40, y: 48 }, { x: 60, y: 50 }, { x: 80, y: 55 }],
    }
    expect(computePalmLineFeatures(lines).headLifeJoined).toBe(false)
  })
})

describe('computePalmLineFeatures completeness bookkeeping', () => {
  it('treats a line with fewer than 4 points as not traced', () => {
    const result = computePalmLineFeatures({ fate: [{ x: 1, y: 1 }, { x: 2, y: 2 }] })
    expect(result.fate).toBeNull()
    expect(result.fatePresent).toBe(false)
    expect(result.linesTracedCount).toBe(0)
  })

  it('counts how many of the 4 lines were fully traced', () => {
    const result = computePalmLineFeatures({
      heart: straightLine(30),
      head: straightLine(30),
      life: straightLine(30),
    })
    expect(result.linesTracedCount).toBe(3)
    expect(result.fatePresent).toBe(false)
  })

  it('reports fatePresent when all 4 fate points were traced', () => {
    const result = computePalmLineFeatures({ fate: straightLine(40) })
    expect(result.fatePresent).toBe(true)
    expect(result.linesTracedCount).toBe(1)
  })

  it('returns an empty feature set for no input', () => {
    const result = computePalmLineFeatures({})
    expect(result.heart).toBeNull()
    expect(result.head).toBeNull()
    expect(result.life).toBeNull()
    expect(result.fate).toBeNull()
    expect(result.linesTracedCount).toBe(0)
  })
})
