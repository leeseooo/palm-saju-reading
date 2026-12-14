import { describe, expect, it } from 'vitest'
import { generateResult } from './generateResult'
import { buildMyeongSikDetail } from '../saju/myeongsik'
import type { GanZhiDisplay, HandFeatures, PalmLineFeatureSet, ReadingInputs, SajuResult } from '../../types'

function ganZhi(hanja: string, korean: string, stemElement: SajuResult['dayMasterElement'], branchElement: SajuResult['dayMasterElement']): GanZhiDisplay {
  return { hanja, korean, stemElement, branchElement }
}

function makeSaju(overrides: Partial<SajuResult> = {}): SajuResult {
  const base: SajuResult = {
    input: {
      year: 1996,
      month: 3,
      day: 14,
      isLeapMonth: false,
      calendarType: 'solar',
      hour: 10,
      minute: 0,
      gender: 'female',
      applySolarTimeCorrection: false,
    },
    pillars: {
      year: ganZhi('丙子', '병자', '화', '수'),
      month: ganZhi('辛卯', '신묘', '금', '목'),
      day: ganZhi('甲午', '갑오', '목', '화'),
      time: ganZhi('己巳', '기사', '토', '화'),
    },
    dayMasterElement: '목',
    dayMasterStemKorean: '갑',
    dayMasterStemHanja: '甲',
    elementCounts: [
      { name: '목', count: 2 },
      { name: '화', count: 3 },
      { name: '토', count: 1 },
      { name: '금', count: 1 },
      { name: '수', count: 1 },
    ],
    dominantElements: ['화'],
    deficientElements: [],
    strength: 'balanced',
    myeongsik: buildMyeongSikDetail('甲', {
      year: { stem: '丙', branch: '子' },
      month: { stem: '辛', branch: '卯' },
      day: { stem: '甲', branch: '午' },
      time: { stem: '己', branch: '巳' },
    }),
  }
  return { ...base, ...overrides }
}

function makeHand(overrides: Partial<HandFeatures> = {}): HandFeatures {
  return {
    handedness: 'right',
    palmRatio: 0.85,
    handType: 'earth',
    indexRingRatio: 1,
    fingerDominance: 'balanced',
    thumbSpreadDeg: 33,
    thumbOpenness: 'balanced',
    ...overrides,
  }
}

function makeLines(overrides: Partial<PalmLineFeatureSet> = {}): PalmLineFeatureSet {
  const feature = { length: 35, curvature: 0.015, lengthCategory: 'medium' as const, curvatureCategory: 'curved' as const }
  return {
    heart: feature,
    head: feature,
    life: feature,
    fate: feature,
    headLifeJoined: false,
    fatePresent: true,
    linesTracedCount: 4,
    ...overrides,
  }
}

function makeInputs(overrides: Partial<ReadingInputs> = {}): ReadingInputs {
  return {
    saju: makeSaju(),
    hand: makeHand(),
    lines: makeLines(),
    ...overrides,
  }
}

describe('generateResult determinism', () => {
  it('returns byte-for-byte identical output for identical inputs', () => {
    const inputs = makeInputs()
    expect(generateResult(inputs)).toEqual(generateResult(makeInputs()))
  })

  it('is stable across repeated calls with the same object', () => {
    const inputs = makeInputs()
    const first = generateResult(inputs)
    const second = generateResult(inputs)
    expect(first).toEqual(second)
  })
})

describe('generateResult structure', () => {
  it('produces the expected section shapes', () => {
    const result = generateResult(makeInputs())
    expect(result.temperamentSummary).toHaveLength(5)
    expect(result.energyPhases).toHaveLength(3)
    expect(result.elements).toHaveLength(5)
    expect(result.palmReadings).toHaveLength(4)
    expect(result.finalSections.map((s) => s.title)).toEqual([
      '한 줄 요약',
      '재물운',
      '연애운',
      '직장운',
      '주의사항',
      '운명적 루프',
    ])
  })

  it('omits palm readings for lines that were not traced', () => {
    const result = generateResult(
      makeInputs({ lines: makeLines({ fate: null, fatePresent: false, linesTracedCount: 3 }) }),
    )
    expect(result.palmReadings).toHaveLength(3)
    expect(result.palmReadings.find((reading) => reading.line === '운명선')).toBeUndefined()
  })

  it('marks deficient elements and the day master in the element balance list', () => {
    const result = generateResult(
      makeInputs({ saju: makeSaju({ deficientElements: ['수'], dayMasterElement: '목' }) }),
    )
    const water = result.elements.find((item) => item.name === '수')
    const wood = result.elements.find((item) => item.name === '목')
    expect(water?.strength).toBe('부족')
    expect(wood?.strength).toBe('일간')
  })
})

describe('generateResult meaningfully varies with its inputs', () => {
  it('produces a different final reading for a different day master element', () => {
    const resultA = generateResult(makeInputs({ saju: makeSaju({ dayMasterElement: '목' }) }))
    const resultB = generateResult(makeInputs({ saju: makeSaju({ dayMasterElement: '수' }) }))
    expect(resultA.finalReading).not.toBe(resultB.finalReading)
  })

  it('produces a different final reading for a different hand type', () => {
    const resultA = generateResult(makeInputs({ hand: makeHand({ handType: 'earth' }) }))
    const resultB = generateResult(makeInputs({ hand: makeHand({ handType: 'water' }) }))
    expect(resultA.finalReading).not.toBe(resultB.finalReading)
  })

  it('produces a different reading for a different saju strength', () => {
    const resultA = generateResult(makeInputs({ saju: makeSaju({ strength: 'strong' }) }))
    const resultB = generateResult(makeInputs({ saju: makeSaju({ strength: 'weak' }) }))
    expect(resultA.temperamentSummary).not.toEqual(resultB.temperamentSummary)
    expect(resultA.energyPhases).not.toEqual(resultB.energyPhases)
  })

  it('produces a different heart-line reading for a different curvature category', () => {
    const straight = makeLines({ heart: { length: 35, curvature: 0, lengthCategory: 'medium', curvatureCategory: 'straight' } })
    const wavy = makeLines({ heart: { length: 35, curvature: 0.05, lengthCategory: 'medium', curvatureCategory: 'wavy' } })

    const resultA = generateResult(makeInputs({ lines: straight }))
    const resultB = generateResult(makeInputs({ lines: wavy }))

    const heartA = resultA.palmReadings.find((reading) => reading.line === '감정선')
    const heartB = resultB.palmReadings.find((reading) => reading.line === '감정선')
    expect(heartA?.saju).not.toBe(heartB?.saju)
  })

  it('reaches a large number of distinct finalReading outputs across the main axes', () => {
    const dayMasters: SajuResult['dayMasterElement'][] = ['목', '화', '토', '금', '수']
    const strengths: SajuResult['strength'][] = ['strong', 'weak', 'balanced']
    const handTypes: HandFeatures['handType'][] = ['earth', 'air', 'fire', 'water']

    const seen = new Set<string>()
    dayMasters.forEach((dayMasterElement) => {
      strengths.forEach((strength) => {
        handTypes.forEach((handType) => {
          const result = generateResult(
            makeInputs({ saju: makeSaju({ dayMasterElement, strength }), hand: makeHand({ handType }) }),
          )
          seen.add(result.finalReading)
        })
      })
    })

    // 5 * 3 * 4 = 60 combinations; require most of them to be textually distinct.
    expect(seen.size).toBeGreaterThanOrEqual(40)
  })
})

describe('generateResult without a hand photo', () => {
  function expectNoPlaceholders(result: ReturnType<typeof generateResult>) {
    const serialized = JSON.stringify(result)
    expect(serialized).not.toMatch(/undefined/)
    expect(serialized).not.toMatch(/알 수 없음/)
    result.temperamentSummary.forEach((section) => {
      expect(section.body.trim().length).toBeGreaterThan(0)
    })
    result.energyPhases.forEach((phase) => {
      expect(phase.text.trim().length).toBeGreaterThan(0)
    })
    result.finalSections.forEach((section) => {
      expect(section.body.trim().length).toBeGreaterThan(0)
    })
    expect(result.finalReading.trim().length).toBeGreaterThan(0)
  }

  it('produces a complete report when hand is null (photo skipped, lines traced)', () => {
    const result = generateResult(makeInputs({ hand: null }))
    expect(result.temperamentSummary).toHaveLength(5)
    expect(result.energyPhases).toHaveLength(3)
    expect(result.elements).toHaveLength(5)
    expect(result.finalSections).toHaveLength(6)
    expect(result.palmReadings).toHaveLength(4)
    expectNoPlaceholders(result)
  })

  it('produces a complete report when hand is null and lines are also skipped', () => {
    const result = generateResult(
      makeInputs({
        hand: null,
        lines: makeLines({
          heart: null,
          head: null,
          life: null,
          fate: null,
          headLifeJoined: false,
          fatePresent: false,
          linesTracedCount: 0,
        }),
      }),
    )
    expect(result.palmReadings).toHaveLength(0)
    expect(result.temperamentSummary).toHaveLength(5)
    expect(result.energyPhases).toHaveLength(3)
    expect(result.finalSections).toHaveLength(6)
    expectNoPlaceholders(result)
  })

  it('is deterministic when hand is null', () => {
    const inputs = makeInputs({ hand: null })
    expect(generateResult(inputs)).toEqual(generateResult(makeInputs({ hand: null })))
  })

  it('still varies with saju inputs when hand is null', () => {
    const resultA = generateResult(makeInputs({ hand: null, saju: makeSaju({ dayMasterElement: '목' }) }))
    const resultB = generateResult(makeInputs({ hand: null, saju: makeSaju({ dayMasterElement: '수' }) }))
    expect(resultA.finalReading).not.toBe(resultB.finalReading)
  })
})
