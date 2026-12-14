import { describe, expect, it } from 'vitest'
import type { SajuInput, SajuResult } from '../../types'
import { stemElement, stemKorean, toGanZhiDisplay } from './ganzhi'
import { buildMyeongSikDetail } from './myeongsik'
import { computeShinsal } from './shinsal'

const baseInput: SajuInput = {
  year: 2000,
  month: 1,
  day: 1,
  isLeapMonth: false,
  calendarType: 'solar',
  hour: null,
  minute: 0,
  gender: 'male',
  applySolarTimeCorrection: false,
}

function makeSaju(dayStemHanja: string, branches: { year: string; month: string; day: string }): SajuResult {
  // 신살 계산은 천간/지지 하나하나만 보므로, 나머지 천간은 전부 일간과
  // 같은 글자로 채워도 계산 결과에 영향이 없다(테스트 목적의 단순화).
  const pillars = {
    year: toGanZhiDisplay(dayStemHanja, branches.year),
    month: toGanZhiDisplay(dayStemHanja, branches.month),
    day: toGanZhiDisplay(dayStemHanja, branches.day),
    time: null,
  }

  return {
    input: baseInput,
    pillars,
    dayMasterElement: stemElement(dayStemHanja),
    dayMasterStemKorean: stemKorean(dayStemHanja),
    dayMasterStemHanja: dayStemHanja,
    elementCounts: [],
    dominantElements: [],
    deficientElements: [],
    strength: 'balanced',
    myeongsik: buildMyeongSikDetail(dayStemHanja, {
      year: { stem: dayStemHanja, branch: branches.year },
      month: { stem: dayStemHanja, branch: branches.month },
      day: { stem: dayStemHanja, branch: branches.day },
      time: null,
    }),
  }
}

describe('computeShinsal', () => {
  it('일간 甲 + 지지에 丑이 있으면 천을귀인만 성립한다', () => {
    const saju = makeSaju('甲', { year: '寅', month: '丑', day: '午' })
    const keys = computeShinsal(saju).map((item) => item.key)
    expect(keys).toEqual(['cheonEulGwiin'])
  })

  it('년지 寅(寅午戌) + 지지에 卯가 있으면 도화살만 성립한다', () => {
    const saju = makeSaju('乙', { year: '寅', month: '卯', day: '巳' })
    const keys = computeShinsal(saju).map((item) => item.key)
    expect(keys).toEqual(['dohwa'])
  })

  it('년지 申(申子辰) + 지지에 寅이 있으면 역마살만 성립한다', () => {
    const saju = makeSaju('丁', { year: '申', month: '寅', day: '卯' })
    const keys = computeShinsal(saju).map((item) => item.key)
    expect(keys).toEqual(['yeokma'])
  })

  it('해당하는 신살이 없으면 빈 배열을 돌려준다', () => {
    const saju = makeSaju('庚', { year: '子', month: '巳', day: '子' })
    expect(computeShinsal(saju)).toEqual([])
  })

  it('일지가 삼합의 고지(辰戌丑未) 자신이면 화개살이 성립한다', () => {
    const saju = makeSaju('丁', { year: '子', month: '戌', day: '辰' })
    const keys = computeShinsal(saju).map((item) => item.key)
    expect(keys).toContain('hwagae')
  })

  it('present 항목마다 공유 가능한 한 줄 문구를 돌려준다', () => {
    const saju = makeSaju('甲', { year: '寅', month: '丑', day: '午' })
    const [item] = computeShinsal(saju)
    expect(item.phrase.length).toBeGreaterThan(0)
    expect(item.label).toBe('천을귀인')
  })
})
