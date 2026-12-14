import type { SajuInput } from '../../types'

// Encodes only the 사주 inputs (birth date/time/calendar/gender/correction) in
// the URL query string — never the uploaded photo, which never leaves the
// browser in the first place. A shared link can therefore reproduce the saju
// half of a reading, but the recipient still uploads their own hand photo.
const PARAM_KEYS = {
  year: 'y',
  month: 'm',
  day: 'd',
  leap: 'leap',
  calendar: 'cal',
  hour: 'h',
  minute: 'min',
  gender: 'g',
  correction: 'corr',
  name: 'n',
} as const

export function encodeSajuToSearchParams(input: SajuInput): URLSearchParams {
  const params = new URLSearchParams()
  params.set(PARAM_KEYS.year, String(input.year))
  params.set(PARAM_KEYS.month, String(input.month))
  params.set(PARAM_KEYS.day, String(input.day))
  params.set(PARAM_KEYS.leap, input.isLeapMonth ? '1' : '0')
  params.set(PARAM_KEYS.calendar, input.calendarType)
  params.set(PARAM_KEYS.hour, input.hour === null ? 'unknown' : String(input.hour))
  params.set(PARAM_KEYS.minute, String(input.minute))
  params.set(PARAM_KEYS.gender, input.gender)
  params.set(PARAM_KEYS.correction, input.applySolarTimeCorrection ? '1' : '0')
  if (input.name) params.set(PARAM_KEYS.name, input.name)
  return params
}

export function buildShareUrl(input: SajuInput): string {
  const params = encodeSajuToSearchParams(input)
  const url = new URL(window.location.href)
  url.search = params.toString()
  url.hash = ''
  return url.toString()
}

function parseIntOrNull(value: string | null): number | null {
  if (value === null) return null
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) ? parsed : null
}

/** Reads 사주 inputs back out of the current URL's query string, if present. */
export function decodeSajuFromSearchParams(search: string): SajuInput | null {
  const params = new URLSearchParams(search)
  const year = parseIntOrNull(params.get(PARAM_KEYS.year))
  const month = parseIntOrNull(params.get(PARAM_KEYS.month))
  const day = parseIntOrNull(params.get(PARAM_KEYS.day))
  const calendar = params.get(PARAM_KEYS.calendar)
  const minute = parseIntOrNull(params.get(PARAM_KEYS.minute))
  const gender = params.get(PARAM_KEYS.gender)

  if (year === null || month === null || day === null || minute === null) return null
  if (calendar !== 'solar' && calendar !== 'lunar') return null
  if (gender !== 'male' && gender !== 'female') return null

  const hourRaw = params.get(PARAM_KEYS.hour)
  const hour = hourRaw === null || hourRaw === 'unknown' ? null : parseIntOrNull(hourRaw)
  const name = params.get(PARAM_KEYS.name)

  return {
    year,
    month,
    day,
    isLeapMonth: params.get(PARAM_KEYS.leap) === '1',
    calendarType: calendar,
    hour,
    minute,
    gender,
    applySolarTimeCorrection: params.get(PARAM_KEYS.correction) === '1',
    ...(name ? { name } : {}),
  }
}
