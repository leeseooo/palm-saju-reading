import { describe, expect, it } from 'vitest'
import { Lunar, Solar } from 'lunar-javascript'
import { computeSaju } from './computeSaju'
import type { SajuInput } from '../../types'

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

/**
 * Reference dates: these two four-pillar results are taken verbatim from
 * lunar-javascript's own test suite (6tail/lunar-javascript,
 * `__tests__/EightChar.test.js`, "test1" and "test2"), which is itself
 * cross-checked against 전통 만세력(수동 계산) by the library's maintainers.
 * We treat the library as a verified source and pin our wrapper's output to
 * it so a regression in our pillar-building/display code (not the library
 * itself) gets caught.
 */
describe('computeSaju reference dates', () => {
  it('matches 2005-12-23 08:37 (solar) -> 乙酉 戊子 辛巳 壬辰', () => {
    const result = computeSaju({
      ...baseInput,
      year: 2005,
      month: 12,
      day: 23,
      hour: 8,
      minute: 37,
    })

    expect(result.pillars.year.hanja).toBe('乙酉')
    expect(result.pillars.month.hanja).toBe('戊子')
    expect(result.pillars.day.hanja).toBe('辛巳')
    expect(result.pillars.time?.hanja).toBe('壬辰')
    expect(result.dayMasterStemHanja).toBe('辛')
    expect(result.dayMasterElement).toBe('금')
  })

  it('matches 1988-02-15 23:30 (solar) -> 戊辰 甲寅 庚子 戊子', () => {
    const result = computeSaju({
      ...baseInput,
      year: 1988,
      month: 2,
      day: 15,
      hour: 23,
      minute: 30,
    })

    expect(result.pillars.year.hanja).toBe('戊辰')
    expect(result.pillars.month.hanja).toBe('甲寅')
    expect(result.pillars.day.hanja).toBe('庚子')
    expect(result.pillars.time?.hanja).toBe('戊子')
    expect(result.dayMasterElement).toBe('금')
  })

  it('returns no time pillar when birth time is unknown', () => {
    const result = computeSaju({ ...baseInput, hour: null })
    expect(result.pillars.time).toBeNull()
  })
})

describe('computeSaju lunar calendar input', () => {
  it('produces the same pillars as the equivalent solar date (round trip via lunar-javascript)', () => {
    const solarInput: SajuInput = { ...baseInput, year: 1999, month: 6, day: 7, hour: 9, minute: 11 }
    const solarResult = computeSaju(solarInput)

    const lunar = Solar.fromYmdHms(1999, 6, 7, 9, 11, 0).getLunar()
    const lunarInput: SajuInput = {
      ...baseInput,
      calendarType: 'lunar',
      year: lunar.getYear(),
      month: Math.abs(lunar.getMonth()),
      day: lunar.getDay(),
      isLeapMonth: lunar.getMonth() < 0,
      hour: 9,
      minute: 11,
    }
    const lunarResult = computeSaju(lunarInput)

    expect(lunarResult.pillars).toEqual(solarResult.pillars)
  })

  it('round-trips through a leap month lunar date', () => {
    // 2020 has a leap 4th lunar month (闰四月); pick a day inside it.
    const leapLunar = Lunar.fromYmdHms(2020, -4, 15, 10, 0, 0)
    const solar = leapLunar.getSolar()

    const lunarInput: SajuInput = {
      ...baseInput,
      calendarType: 'lunar',
      year: 2020,
      month: 4,
      day: 15,
      isLeapMonth: true,
      hour: 10,
      minute: 0,
    }
    const solarInput: SajuInput = {
      ...baseInput,
      year: solar.getYear(),
      month: solar.getMonth(),
      day: solar.getDay(),
      hour: 10,
      minute: 0,
    }

    expect(computeSaju(lunarInput).pillars).toEqual(computeSaju(solarInput).pillars)
  })
})

describe('KST solar-time correction toggle', () => {
  it('shifts the time pillar branch by ~30 minutes, crossing a 시지(時支) boundary', () => {
    // 23:00-00:59 -> 子(子), 21:00-22:59 -> 亥. 23:15 minus 30min = 22:45.
    const withoutCorrection = computeSaju({
      ...baseInput,
      year: 2010,
      month: 5,
      day: 5,
      hour: 23,
      minute: 15,
      applySolarTimeCorrection: false,
    })
    const withCorrection = computeSaju({
      ...baseInput,
      year: 2010,
      month: 5,
      day: 5,
      hour: 23,
      minute: 15,
      applySolarTimeCorrection: true,
    })

    expect(withoutCorrection.pillars.time?.branchElement).toBeDefined()
    expect(withoutCorrection.pillars.time?.hanja.endsWith('子')).toBe(true)
    expect(withCorrection.pillars.time?.hanja.endsWith('亥')).toBe(true)
  })
})

describe('element counts and strength', () => {
  it('always counts exactly 2 elements per pillar (stem + branch)', () => {
    const result = computeSaju({ ...baseInput, hour: 10 })
    const total = result.elementCounts.reduce((sum, item) => sum + item.count, 0)
    expect(total).toBe(8) // year+month+day+time, 2 each
  })

  it('omits the time pillar from counts when birth time is unknown', () => {
    const result = computeSaju({ ...baseInput, hour: null })
    const total = result.elementCounts.reduce((sum, item) => sum + item.count, 0)
    expect(total).toBe(6)
  })

  it('classifies strength as one of the three known buckets', () => {
    const result = computeSaju({ ...baseInput, hour: 10 })
    expect(['strong', 'weak', 'balanced']).toContain(result.strength)
  })
})
