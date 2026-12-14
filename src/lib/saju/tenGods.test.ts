import { describe, expect, it } from 'vitest'
import {
  countTenGodGroups,
  hiddenStemTenGods,
  mainHiddenStem,
  tenGodBetweenStems,
  tenGodOfBranch,
  twelveStageKorean,
} from './tenGods'
import { buildMyeongSikDetail } from './myeongsik'

/**
 * Reference chart: 2000-01-01 12:00 (solar, male) -> 己卯 丙子 戊午 戊午
 * (verified against lunar-javascript's own EightChar output, see
 * computeSaju.test.ts and daeun.test.ts). Day master is 戊(토).
 */
describe('tenGodBetweenStems against the 2000-01-01 reference chart', () => {
  it('일간 戊 vs 己(년간) = 겁재 (같은 토, 다른 음양)', () => {
    expect(tenGodBetweenStems('戊', '己')).toBe('겁재')
  })

  it('일간 戊 vs 丙(월간) = 편인 (화생토, 같은 음양)', () => {
    expect(tenGodBetweenStems('戊', '丙')).toBe('편인')
  })

  it('일간 戊 vs 戊(시간) = 비견 (같은 토, 같은 음양)', () => {
    expect(tenGodBetweenStems('戊', '戊')).toBe('비견')
  })
})

describe('tenGodOfBranch (지장간 본기 기준)', () => {
  it('일간 戊 vs 월지 子의 십성은 정재 (본기 癸, 토극수, 다른 음양)', () => {
    expect(mainHiddenStem('子')).toBe('癸')
    expect(tenGodOfBranch('戊', '子')).toBe('정재')
  })

  it('일간 戊 vs 일지/시지 午의 십성은 정인 (본기 丁, 화생토, 다른 음양)', () => {
    expect(mainHiddenStem('午')).toBe('丁')
    expect(tenGodOfBranch('戊', '午')).toBe('정인')
  })
})

describe('hiddenStemTenGods', () => {
  it('지장간 전체를 십성과 함께 돌려주고, 본기를 정확히 표시한다', () => {
    const entries = hiddenStemTenGods('戊', '午')
    expect(entries.map((entry) => entry.stem)).toEqual(['丙', '己', '丁'])
    expect(entries.find((entry) => entry.main)?.stem).toBe('丁')
  })
})

describe('twelveStageKorean', () => {
  it('lunar-javascript의 한자 12운성을 한국어로 옮긴다', () => {
    expect(twelveStageKorean('帝旺')).toBe('제왕')
    expect(twelveStageKorean('沐浴')).toBe('목욕')
    expect(twelveStageKorean('胎')).toBe('태')
  })
})

describe('countTenGodGroups', () => {
  it('명식 전체(천간+지지)의 십성을 그룹별로 센다', () => {
    const detail = buildMyeongSikDetail('戊', {
      year: { stem: '己', branch: '卯' },
      month: { stem: '丙', branch: '子' },
      day: { stem: '戊', branch: '午' },
      time: { stem: '戊', branch: '午' },
    })
    const counts = countTenGodGroups(detail)
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0)
    // 7칸(일간 자신 제외: 년간,월간,시간,년지,월지,일지,시지)을 센다.
    expect(total).toBe(7)
    expect(counts.인성).toBeGreaterThan(0)
  })
})
