import type { SajuInput, SajuResult } from '../types'

// 감정서(CertificateSection)와 공유 카드(ResultShareCard)가 똑같은 문구를
// 쓰도록 포맷 함수를 한곳에 모아둔다. 둘 다 "같은 명식 -> 같은 문장"이어야
// 하므로 전부 순수 함수다.

const CALENDAR_LABEL: Record<SajuInput['calendarType'], string> = {
  solar: '양력',
  lunar: '음력',
}

export function certificateDisplayName(input: SajuInput): string {
  return input.name?.trim() || '귀하'
}

export function formatBirth(input: SajuInput): string {
  const datePart = `${input.year}년 ${input.month}월 ${input.day}일(${CALENDAR_LABEL[input.calendarType]}${
    input.isLeapMonth ? ', 윤달' : ''
  })`
  const timePart =
    input.hour === null
      ? '시간 모름'
      : `${String(input.hour).padStart(2, '0')}시 ${String(input.minute).padStart(2, '0')}분`
  return `${datePart} ${timePart}`
}

export function formatIssuedAt(date: Date): string {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function buildCertificateSummary(saju: SajuResult, currentDaeunGanzhi: string | null): string {
  const strengthLabel = saju.strength === 'strong' ? '신강' : saju.strength === 'weak' ? '신약' : '중화'
  const base = `일간 ${saju.dayMasterStemKorean}(${saju.dayMasterElement}) 기운에 ${strengthLabel} 구조를 가진 명식이다.`
  const daeunText = currentDaeunGanzhi
    ? ` 지금은 ${currentDaeunGanzhi} 대운이 흐르는 구간으로, 평소의 기질이 이 대운의 색을 입고 드러난다.`
    : ' 대운이 아직 시작되기 전이라, 타고난 기질 그대로가 가장 선명하게 드러나는 시기다.'
  return `${base}${daeunText}`
}
