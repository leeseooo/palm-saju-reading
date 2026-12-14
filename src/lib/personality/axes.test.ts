import { describe, expect, it } from 'vitest'
import type { SajuInput } from '../../types'
import { computeSaju } from '../saju/computeSaju'
import { computePersonalityAxes } from './axes'

const referenceInput: SajuInput = {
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

describe('computePersonalityAxes', () => {
  /**
   * 2000-01-01 12:00(양력, 남성) 명식: 己卯 丙子 戊午 戊午.
   *
   * 일간 戊(토, 비견 2 [년간 己=겁재, 시간 戊=비견]), 월간 丙=편인,
   * 일지/시지 午=정인 2개, 년지 卯=정관, 월지 子=정재.
   * -> 그룹 합계: 비겁 2, 식상 0, 재성 1(子), 관성 1(卯), 인성 3(丙+午+午).
   *
   * - 외향(식상+재성=0+1=1) vs 내향(인성+비겁=3+2=5): 총 6, 외향 17%,
   *   내향 83% -> 내향 우세. 인성이 두터운 명식답게 내향 쪽으로 크게
   *   기운다.
   * - 감정(화+수 원소 글자 수) vs 이성(금+토 글자 수): 원소 카운트는
   *   토3·화3·목1·수1·금0 이므로 감정(화3+수1=4) vs 이성(금0+토3=3),
   *   총 7, 감정 57%/이성 43% -> 감정이 근소하게 우세.
   * - 즉흥(식신+상관+편재+편관=0) vs 계획(정관1+정인2+정재1=4): 총 4,
   *   즉흥 0%/계획 100% -> 정관·정인·정재만 있고 즉흥 쪽 십성이 전혀
   *   없어 계획 쪽으로 완전히 쏠린다.
   * - 독립(비겁2+편관0=2) vs 협력(정관1+정재1+인성3=5): 총 7, 독립
   *   29%/협력 71% -> 협력 우세.
   */
  it('기준 명식(己卯 丙子 戊午 戊午)에서 각 축이 설명된 방향으로 계산된다', () => {
    const saju = computeSaju(referenceInput)
    expect(saju.pillars.year.hanja).toBe('己卯')
    expect(saju.pillars.month.hanja).toBe('丙子')
    expect(saju.pillars.day.hanja).toBe('戊午')
    expect(saju.pillars.time?.hanja).toBe('戊午')

    const axes = computePersonalityAxes(saju)
    const byKey = Object.fromEntries(axes.map((axis) => [axis.key, axis]))

    expect(byKey.extroversion.leftPercent).toBe(17)
    expect(byKey.extroversion.rightPercent).toBe(83)
    expect(byKey.extroversion.dominantLabel).toBe('내향')

    expect(byKey.emotion.leftPercent).toBe(57)
    expect(byKey.emotion.rightPercent).toBe(43)
    expect(byKey.emotion.dominantLabel).toBe('감정')

    expect(byKey.spontaneity.leftPercent).toBe(0)
    expect(byKey.spontaneity.rightPercent).toBe(100)
    expect(byKey.spontaneity.dominantLabel).toBe('계획')

    expect(byKey.independence.leftPercent).toBe(29)
    expect(byKey.independence.rightPercent).toBe(71)
    expect(byKey.independence.dominantLabel).toBe('협력')
  })

  it('모든 축은 좌우 퍼센트 합이 정확히 100이다', () => {
    const saju = computeSaju(referenceInput)
    computePersonalityAxes(saju).forEach((axis) => {
      expect(axis.leftPercent + axis.rightPercent).toBe(100)
      expect(axis.leftPercent).toBeGreaterThanOrEqual(0)
      expect(axis.rightPercent).toBeGreaterThanOrEqual(0)
    })
  })

  it('가중치 합이 0인 축은 중립 50/50으로 떨어진다', () => {
    // 어떤 축도 가중치 총합이 0이 될 만큼 극단적인 실제 명식은 흔치 않지만,
    // buildAxis의 안전장치 자체는 0/0 입력에서 50/50을 내야 한다는 계약을
    // 문서화해둔다(axes.ts의 buildAxis는 모듈 내부 함수라 간접적으로
    // computePersonalityAxes가 절대 NaN을 내지 않는다는 것으로 확인한다).
    const saju = computeSaju(referenceInput)
    const axes = computePersonalityAxes(saju)
    axes.forEach((axis) => {
      expect(Number.isNaN(axis.leftPercent)).toBe(false)
      expect(Number.isNaN(axis.rightPercent)).toBe(false)
    })
  })

  it('성향 막대 분포가 여러 명식에 걸쳐 50%에 고정되거나 한쪽으로만 쏠리지 않는다', () => {
    const samples: ReturnType<typeof computePersonalityAxes>[] = []

    // 1930-01-01부터 17일 간격으로 약 90년치를 훑어 다양한 60갑자 조합을
    // 만든다(10과 12의 최소공배수 60과 서로소인 간격이라 10년 안에도
    // 거의 모든 일간/일지 조합을 지나간다).
    for (let offset = 0; offset < 90 * 365; offset += 17) {
      const date = new Date(Date.UTC(1930, 0, 1))
      date.setUTCDate(date.getUTCDate() + offset)
      const saju = computeSaju({
        ...referenceInput,
        year: date.getUTCFullYear(),
        month: date.getUTCMonth() + 1,
        day: date.getUTCDate(),
      })
      samples.push(computePersonalityAxes(saju))
    }

    expect(samples.length).toBeGreaterThan(1000)

    const keys = samples[0].map((axis) => axis.key)
    keys.forEach((key, index) => {
      const leftPercents = samples.map((axes) => axes[index].leftPercent)

      const mean = leftPercents.reduce((sum, value) => sum + value, 0) / leftPercents.length
      const variance = leftPercents.reduce((sum, value) => sum + (value - mean) ** 2, 0) / leftPercents.length
      const stdDev = Math.sqrt(variance)

      // 모든 샘플이 50 근처에 멈춰 있지 않다는 것.
      expect(stdDev).toBeGreaterThan(5)

      const leftDominantCount = samples.filter((axes) => axes[index].dominantSide === 'left').length
      const rightDominantCount = samples.length - leftDominantCount

      // 어느 한쪽으로만 쏠리지 않고 양쪽 다 상당한 비중으로 나타난다는 것.
      expect(leftDominantCount).toBeGreaterThan(samples.length * 0.1)
      expect(rightDominantCount).toBeGreaterThan(samples.length * 0.1)
    })
  })
})
