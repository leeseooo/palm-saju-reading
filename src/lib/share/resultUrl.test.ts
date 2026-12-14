import { describe, expect, it } from 'vitest'
import { decodeSajuFromSearchParams, encodeSajuToSearchParams } from './resultUrl'
import type { SajuInput } from '../../types'

const sample: SajuInput = {
  year: 1996,
  month: 3,
  day: 14,
  isLeapMonth: false,
  calendarType: 'solar',
  hour: 9,
  minute: 30,
  gender: 'female',
  applySolarTimeCorrection: true,
}

describe('saju <-> URL round trip', () => {
  it('round-trips a full input', () => {
    const params = encodeSajuToSearchParams(sample)
    expect(decodeSajuFromSearchParams(`?${params.toString()}`)).toEqual(sample)
  })

  it('round-trips an unknown birth time', () => {
    const input: SajuInput = { ...sample, hour: null }
    const params = encodeSajuToSearchParams(input)
    expect(decodeSajuFromSearchParams(`?${params.toString()}`)).toEqual(input)
  })

  it('round-trips a leap lunar month', () => {
    const input: SajuInput = { ...sample, calendarType: 'lunar', isLeapMonth: true }
    const params = encodeSajuToSearchParams(input)
    expect(decodeSajuFromSearchParams(`?${params.toString()}`)).toEqual(input)
  })

  it('round-trips an optional name', () => {
    const input: SajuInput = { ...sample, name: '민준' }
    const params = encodeSajuToSearchParams(input)
    expect(decodeSajuFromSearchParams(`?${params.toString()}`)).toEqual(input)
  })

  it('omits the name key entirely when there is no name (old links keep working)', () => {
    const params = encodeSajuToSearchParams(sample)
    expect(params.has('n')).toBe(false)
    expect(decodeSajuFromSearchParams(`?${params.toString()}`)).toEqual(sample)
  })

  it('returns null when required fields are missing', () => {
    expect(decodeSajuFromSearchParams('?y=1996')).toBeNull()
  })

  it('returns null for garbage input', () => {
    expect(decodeSajuFromSearchParams('')).toBeNull()
  })
})
