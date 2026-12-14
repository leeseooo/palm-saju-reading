import { Lunar, Solar } from 'lunar-javascript'
import type { ElementName, GanZhiDisplay, SajuInput, SajuResult } from '../../types'
import {
  ALL_ELEMENTS,
  branchElement,
  elementThatGenerates,
  stemElement,
  stemKorean,
  toGanZhiDisplay,
} from './ganzhi'
import { buildMyeongSikDetail } from './myeongsik'
import { twelveStageKorean } from './tenGods'

/**
 * KST(한국표준시, 동경 135도 기준)는 서울의 실제 평균 태양시보다 약 30분 빠릅니다.
 * 전통 명리학의 시주(時柱)는 시계 시간이 아니라 태어난 지역의 태양시를 기준으로
 * 하므로, 많은 만세력 서비스가 -30분 보정을 선택 옵션으로 제공합니다. 정확한 보정
 * 값은 출생지 경도에 따라 달라지지만(서울 기준으로는 약 -32분), 이 앱은 "대략 -30분"
 * 이라는 통용되는 근사치를 그대로 토글로 제공하고, 정밀한 경도 보정은 하지 않는다는
 * 점을 README에 명시합니다.
 */
const SOLAR_TIME_CORRECTION_MINUTES = 30

export function buildSolar(input: SajuInput) {
  const hour = input.hour ?? 12
  const minute = input.minute ?? 0

  let totalMinutes = hour * 60 + minute
  if (input.applySolarTimeCorrection) {
    totalMinutes -= SOLAR_TIME_CORRECTION_MINUTES
  }

  // Correction can push us into the previous day; emulate that by walking the
  // solar date backwards one day and wrapping the minutes.
  const { year, month, day } = input
  let dayOffset = 0
  while (totalMinutes < 0) {
    totalMinutes += 24 * 60
    dayOffset -= 1
  }
  while (totalMinutes >= 24 * 60) {
    totalMinutes -= 24 * 60
    dayOffset += 1
  }

  const correctedHour = Math.floor(totalMinutes / 60)
  const correctedMinute = totalMinutes % 60

  if (input.calendarType === 'lunar') {
    const lunar = Lunar.fromYmdHms(
      year,
      input.isLeapMonth ? -month : month,
      day,
      correctedHour,
      correctedMinute,
      0,
    )
    const solar = lunar.getSolar()
    if (dayOffset !== 0) {
      return Solar.fromYmdHms(
        solar.getYear(),
        solar.getMonth(),
        solar.getDay() + dayOffset,
        correctedHour,
        correctedMinute,
        0,
      )
    }
    return solar
  }

  if (dayOffset !== 0) {
    const solar = Solar.fromYmdHms(year, month, day, 12, 0, 0)
    // lunar-javascript solar dates normalize overflowing day numbers for us.
    return Solar.fromYmdHms(solar.getYear(), solar.getMonth(), solar.getDay() + dayOffset, correctedHour, correctedMinute, 0)
  }

  return Solar.fromYmdHms(year, month, day, correctedHour, correctedMinute, 0)
}

function countElements(pillars: GanZhiDisplay[]): Map<ElementName, number> {
  const counts = new Map<ElementName, number>(ALL_ELEMENTS.map((element) => [element, 0]))

  pillars.forEach((pillar) => {
    counts.set(pillar.stemElement, (counts.get(pillar.stemElement) ?? 0) + 1)
    counts.set(pillar.branchElement, (counts.get(pillar.branchElement) ?? 0) + 1)
  })

  return counts
}

/**
 * 일간(日干)의 강약을 간단히 추정합니다. 정식 명리학은 월지의 득령 여부, 통근,
 * 합충 등을 종합적으로 따지지만, 이 앱은 "엔터테인먼트 리딩" 목적에 맞게
 * 단순화된 휴리스틱만 사용합니다: 비겁(같은 오행)과 인성(일간을 생하는 오행)의
 * 비중이 절반을 넘으면 신강, 1/3 미만이면 신약, 그 사이는 균형으로 봅니다.
 */
function estimateStrength(dayMasterElement: ElementName, counts: Map<ElementName, number>): SajuResult['strength'] {
  const supportive = new Set<ElementName>([dayMasterElement, elementThatGenerates(dayMasterElement)])
  const total = Array.from(counts.values()).reduce((sum, value) => sum + value, 0)
  const supportiveCount = Array.from(counts.entries())
    .filter(([element]) => supportive.has(element))
    .reduce((sum, [, value]) => sum + value, 0)

  const ratio = total === 0 ? 0 : supportiveCount / total

  if (ratio >= 0.5) return 'strong'
  if (ratio < 1 / 3) return 'weak'
  return 'balanced'
}

export function computeSaju(input: SajuInput): SajuResult {
  const solar = buildSolar(input)
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  const yearPillar = toGanZhiDisplay(eightChar.getYearGan(), eightChar.getYearZhi())
  const monthPillar = toGanZhiDisplay(eightChar.getMonthGan(), eightChar.getMonthZhi())
  const dayPillar = toGanZhiDisplay(eightChar.getDayGan(), eightChar.getDayZhi())
  const timePillar = input.hour === null ? null : toGanZhiDisplay(eightChar.getTimeGan(), eightChar.getTimeZhi())

  const pillarsForCount = [yearPillar, monthPillar, dayPillar, ...(timePillar ? [timePillar] : [])]
  const counts = countElements(pillarsForCount)
  const elementCounts = ALL_ELEMENTS.map((name) => ({ name, count: counts.get(name) ?? 0 }))
  const average = pillarsForCount.length * 2 / ALL_ELEMENTS.length

  const dominantElements = elementCounts.filter((item) => item.count >= Math.ceil(average + 1)).map((item) => item.name)
  const deficientElements = elementCounts.filter((item) => item.count === 0).map((item) => item.name)

  const dayMasterStemHanja = eightChar.getDayGan()
  const dayMasterElement = stemElement(dayMasterStemHanja)

  const myeongsik = buildMyeongSikDetail(dayMasterStemHanja, {
    year: { stem: eightChar.getYearGan(), branch: eightChar.getYearZhi() },
    month: { stem: eightChar.getMonthGan(), branch: eightChar.getMonthZhi() },
    day: { stem: eightChar.getDayGan(), branch: eightChar.getDayZhi() },
    time: input.hour === null ? null : { stem: eightChar.getTimeGan(), branch: eightChar.getTimeZhi() },
  })
  myeongsik.year.twelveStage = twelveStageKorean(eightChar.getYearDiShi())
  myeongsik.month.twelveStage = twelveStageKorean(eightChar.getMonthDiShi())
  myeongsik.day.twelveStage = twelveStageKorean(eightChar.getDayDiShi())
  if (myeongsik.time && input.hour !== null) {
    myeongsik.time.twelveStage = twelveStageKorean(eightChar.getTimeDiShi())
  }

  return {
    input,
    pillars: { year: yearPillar, month: monthPillar, day: dayPillar, time: timePillar },
    dayMasterElement,
    dayMasterStemKorean: stemKorean(dayMasterStemHanja),
    dayMasterStemHanja,
    elementCounts,
    dominantElements,
    deficientElements,
    strength: estimateStrength(dayMasterElement, counts),
    myeongsik,
  }
}

export { branchElement, stemElement }
