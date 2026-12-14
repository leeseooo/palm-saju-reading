import type { ElementName, GanZhiDisplay } from '../../types'

// 십간(十干) / 십이지(十二支) — Hanja, Korean reading, 오행, 음양.
// Ordered to match the index used throughout lunar-javascript's output
// (甲=0 ... 癸=9, 子=0 ... 亥=11).

export const HEAVENLY_STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const HEAVENLY_STEMS_KOREAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const

export const EARTHLY_BRANCHES_HANJA = [
  '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥',
] as const
export const EARTHLY_BRANCHES_KOREAN = [
  '자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해',
] as const

// 천간 오행: 갑을=목, 병정=화, 무기=토, 경신=금, 임계=수
const STEM_ELEMENT_BY_INDEX: ElementName[] = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수']
// 천간 음양: 짝수 index(갑병무경임) = 양, 홀수 = 음
const STEM_YINYANG_BY_INDEX: Array<'양' | '음'> = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음']

// 지지 오행: 해자=수, 인묘=목, 사오=화, 신유=금, 진술축미=토
const BRANCH_ELEMENT_BY_INDEX: ElementName[] = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수']

export function stemIndexFromHanja(hanja: string): number {
  const index = HEAVENLY_STEMS_HANJA.indexOf(hanja as (typeof HEAVENLY_STEMS_HANJA)[number])
  if (index === -1) throw new Error(`알 수 없는 천간 문자: ${hanja}`)
  return index
}

export function branchIndexFromHanja(hanja: string): number {
  const index = EARTHLY_BRANCHES_HANJA.indexOf(hanja as (typeof EARTHLY_BRANCHES_HANJA)[number])
  if (index === -1) throw new Error(`알 수 없는 지지 문자: ${hanja}`)
  return index
}

export function stemElement(hanja: string): ElementName {
  return STEM_ELEMENT_BY_INDEX[stemIndexFromHanja(hanja)]
}

export function stemYinYang(hanja: string): '양' | '음' {
  return STEM_YINYANG_BY_INDEX[stemIndexFromHanja(hanja)]
}

export function branchElement(hanja: string): ElementName {
  return BRANCH_ELEMENT_BY_INDEX[branchIndexFromHanja(hanja)]
}

export function stemKorean(hanja: string): string {
  return HEAVENLY_STEMS_KOREAN[stemIndexFromHanja(hanja)]
}

export function branchKorean(hanja: string): string {
  return EARTHLY_BRANCHES_KOREAN[branchIndexFromHanja(hanja)]
}

/** Builds a display pillar (년주/월주/일주/시주) from a stem+branch hanja pair, e.g. "甲", "子". */
export function toGanZhiDisplay(stemHanja: string, branchHanja: string): GanZhiDisplay {
  return {
    hanja: `${stemHanja}${branchHanja}`,
    korean: `${stemKorean(stemHanja)}${branchKorean(branchHanja)}`,
    stemElement: stemElement(stemHanja),
    branchElement: branchElement(branchHanja),
  }
}

// 상생(相生): 목생화 화생토 토생금 금생수 수생목
const GENERATES: Record<ElementName, ElementName> = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }
// 상극(相剋): 목극토 토극수 수극화 화극금 금극목
const CONTROLS: Record<ElementName, ElementName> = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' }

export function elementThatGenerates(target: ElementName): ElementName {
  const entry = (Object.entries(GENERATES) as Array<[ElementName, ElementName]>).find(
    ([, generated]) => generated === target,
  )
  if (!entry) throw new Error(`오행 상생 관계를 찾을 수 없습니다: ${target}`)
  return entry[0]
}

export function elementThatControls(target: ElementName): ElementName {
  const entry = (Object.entries(CONTROLS) as Array<[ElementName, ElementName]>).find(
    ([, controlled]) => controlled === target,
  )
  if (!entry) throw new Error(`오행 상극 관계를 찾을 수 없습니다: ${target}`)
  return entry[0]
}

export const ALL_ELEMENTS: ElementName[] = ['목', '화', '토', '금', '수']
