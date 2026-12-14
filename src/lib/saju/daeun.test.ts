import { describe, expect, it } from 'vitest'
import { computeSaju } from './computeSaju'
import { computeDaeun } from './daeun'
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

describe('computeDaeun direction (EightChar.getYun)', () => {
  it('남성, 년간이 음간(己)이면 역행한다', () => {
    const saju = computeSaju(baseInput)
    const daeun = computeDaeun(saju, new Date(2010, 0, 1))
    expect(daeun.forward).toBe(false)
  })

  it('같은 생년월일, 여성이면 순행한다', () => {
    const saju = computeSaju({ ...baseInput, gender: 'female' })
    const daeun = computeDaeun(saju, new Date(2010, 0, 1))
    expect(daeun.forward).toBe(true)
  })
})

describe('computeDaeun decades for the 2000-01-01 12:00 (male) reference chart', () => {
  const saju = computeSaju(baseInput)

  it('8개 구간을 돌려주고, 첫 구간은 대운수 9세 2008년 乙亥다', () => {
    const daeun = computeDaeun(saju, new Date(2010, 0, 1))
    expect(daeun.decades).toHaveLength(8)
    expect(daeun.startAge).toBe(9)

    const first = daeun.decades[0]
    expect(first.startAge).toBe(9)
    expect(first.endAge).toBe(18)
    expect(first.startYear).toBe(2008)
    expect(first.ganzhi.hanja).toBe('乙亥')
    // 乙(목)이 일간 戊(토)를 극하는 관계, 음양이 달라 정관.
    expect(first.stemTenGod).toBe('정관')
    // 亥의 본기는 壬(수), 일간 戊가 수를 극하는 관계, 음양이 같아 편재.
    expect(first.branchTenGod).toBe('편재')
  })

  it('과거/현재/미래 구간을 오늘 날짜 기준으로 나눈다', () => {
    const daeun = computeDaeun(saju, new Date(2015, 0, 1)) // 만 나이 16세
    expect(daeun.decades[0].phase).toBe('current') // 9~18세
    expect(daeun.decades[1].phase).toBe('future') // 19~28세
  })

  it('시간이 지나면 이전 구간은 past로 바뀐다', () => {
    const daeun = computeDaeun(saju, new Date(2030, 0, 1)) // 만 나이 31세
    expect(daeun.decades[0].phase).toBe('past')
    expect(daeun.decades[1].phase).toBe('past')
    expect(daeun.decades[2].phase).toBe('current') // 29~38세
  })

  it('각 구간마다 비어 있지 않은 해석 문구가 있다', () => {
    const daeun = computeDaeun(saju, new Date(2010, 0, 1))
    daeun.decades.forEach((decade) => {
      expect(decade.reading.length).toBeGreaterThan(0)
    })
  })
})
