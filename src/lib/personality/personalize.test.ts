import { describe, expect, it } from 'vitest'
import type { SajuInput } from '../../types'
import { computeSaju } from '../saju/computeSaju'
import { getIljuType } from './iljuTypes'
import { dominantTenGodGroup, missingTenGodGroup, personalizeRelatable } from './personalize'

const baseInput: SajuInput = {
  year: 2000,
  month: 1,
  day: 1,
  isLeapMonth: false,
  calendarType: 'solar',
  hour: 12,
  minute: 0,
  gender: 'male',
  applySolarTimeCorrection: false,
}

// 두 날짜 모두 일주가 戊午로 동일하지만(아래에서 확인), 나머지 명식이 달라
// 우세/부족 십성 그룹과 신강신약이 달라진다.
const sameIljuDifferentChart = {
  first: { ...baseInput, year: 1950, month: 7, day: 22 },
  second: { ...baseInput, year: 1952, month: 3, day: 13 },
}

describe('personalizeRelatable', () => {
  it('같은 입력에 대해 항상 같은 결과를 낸다(결정적)', () => {
    const saju = computeSaju(baseInput)
    const base = getIljuType(saju.pillars.day.hanja).relatable

    const first = personalizeRelatable(base, saju)
    const second = personalizeRelatable(base, saju)

    expect(first).toEqual(second)
  })

  it('빈 배열이 들어오면 그대로 빈 배열을 돌려준다', () => {
    const saju = computeSaju(baseInput)
    expect(personalizeRelatable([], saju)).toEqual([])
  })

  it('첫 문장과 마지막 문장에만 꼬리말이 붙고, 원래 문장은 그대로 포함된다', () => {
    const saju = computeSaju(baseInput)
    const base = getIljuType(saju.pillars.day.hanja).relatable
    const personalized = personalizeRelatable(base, saju)

    expect(personalized).toHaveLength(base.length)
    personalized.forEach((sentence, index) => {
      expect(sentence.startsWith(base[index])).toBe(true)
    })
    expect(personalized[0]).not.toBe(base[0])
    expect(personalized[personalized.length - 1]).not.toBe(base[base.length - 1])
    // 가운데 문장(있다면)은 손대지 않는다.
    if (base.length > 2) {
      expect(personalized[1]).toBe(base[1])
    }
  })

  it('같은 일주라도 명식이 다르면(우세/부족 십성, 신강신약) 개인화된 문장이 달라진다', () => {
    const sajuA = computeSaju(sameIljuDifferentChart.first)
    const sajuB = computeSaju(sameIljuDifferentChart.second)

    // 두 명식 모두 일주가 戊午로 동일한 것을 전제로 한다.
    expect(sajuA.pillars.day.hanja).toBe('戊午')
    expect(sajuB.pillars.day.hanja).toBe('戊午')

    const base = getIljuType('戊午').relatable
    const personalizedA = personalizeRelatable(base, sajuA)
    const personalizedB = personalizeRelatable(base, sajuB)

    const chartsDiffer =
      dominantTenGodGroup(sajuA) !== dominantTenGodGroup(sajuB) ||
      missingTenGodGroup(sajuA) !== missingTenGodGroup(sajuB) ||
      sajuA.strength !== sajuB.strength

    // 이 두 샘플 날짜는 (의도적으로) 우세/부족 그룹이나 신강신약 중
    // 적어도 하나가 다르게 골랐다. 전제가 깨지면 이 테스트 자체가
    // 의미가 없으므로 명시적으로 확인한다.
    expect(chartsDiffer).toBe(true)
    expect(personalizedA).not.toEqual(personalizedB)
  })
})
