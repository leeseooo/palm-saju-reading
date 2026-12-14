import { describe, expect, it } from 'vitest'
import { computeSaju } from './computeSaju'
import { computeIljin } from './iljin'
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

describe('computeIljin reads the local calendar date, not UTC', () => {
  const saju = computeSaju(baseInput)

  it('2024-01-01 00:30(로컬)의 일진은 甲子다', () => {
    // new Date(y, m, d, h, min)은 항상 "로컬" 구성요소로 만들어지므로,
    // getFullYear()/getMonth()/getDate()/getHours()로 그대로 다시 읽으면
    // 입력한 값과 정확히 같다. toISOString()을 거쳐 UTC로 왕복했다면
    // UTC+가 아닌 지역에서 자정 근처 날짜가 하루 밀릴 수 있었다.
    const iljin = computeIljin(saju, new Date(2024, 0, 1, 0, 30))
    expect(iljin.pillar.hanja).toBe('甲子')
  })

  it('하루 전날 23:30의 일진은 다른 날(癸亥)로 계산된다', () => {
    const iljin = computeIljin(saju, new Date(2023, 11, 31, 23, 30))
    expect(iljin.pillar.hanja).toBe('癸亥')
  })
})

describe('computeIljin ten-god relation and 합/충', () => {
  const saju = computeSaju(baseInput) // 일간 戊, 일지 午

  it('십성과 키워드를 함께 계산한다', () => {
    const iljin = computeIljin(saju, new Date(2024, 0, 1, 0, 30)) // 甲子
    // 甲(목)이 일간 戊(토)를 극하는 관계, 음양이 같아 편관.
    expect(iljin.stemTenGod).toBe('편관')
    expect(iljin.keyword.length).toBeGreaterThan(0)
  })

  it('오늘의 일지가 평소 일지(午)와 충이면 충으로 표시한다', () => {
    // 2024-01-01 00:30의 일지는 子, 午와는 충 관계.
    const iljin = computeIljin(saju, new Date(2024, 0, 1, 0, 30))
    expect(iljin.branchRelation).toBe('충')
  })

  it('좋은 시간대는 오늘 일지와 합이 되는 지지의 시간대다', () => {
    const iljin = computeIljin(saju, new Date(2024, 0, 1, 0, 30)) // 일지 子, 합은 丑
    expect(iljin.goodHourRange).toBe('01시~03시(축시)')
  })

  it('같은 날이면 몇 번을 계산해도 같은 결과를 돌려준다(결정론적)', () => {
    const a = computeIljin(saju, new Date(2024, 0, 1, 9, 0))
    const b = computeIljin(saju, new Date(2024, 0, 1, 14, 0))
    expect(a).toEqual(b)
  })
})
