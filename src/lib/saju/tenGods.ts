import { TEN_GOD_NAMES } from '../../types'
import type { HiddenStemEntry, MyeongSikDetail, TenGodGroup, TenGodName } from '../../types'
import { elementThatControls, elementThatGenerates, stemElement, stemYinYang } from './ganzhi'

export const TEN_GOD_GROUP: Record<TenGodName, TenGodGroup> = {
  비견: '비겁',
  겁재: '비겁',
  식신: '식상',
  상관: '식상',
  편재: '재성',
  정재: '재성',
  편관: '관성',
  정관: '관성',
  편인: '인성',
  정인: '인성',
}

export const TEN_GOD_HANJA: Record<TenGodName, string> = {
  비견: '比肩',
  겁재: '劫財',
  식신: '食神',
  상관: '傷官',
  편재: '偏財',
  정재: '正財',
  편관: '偏官',
  정관: '正官',
  편인: '偏印',
  정인: '正印',
}

/**
 * 십성(十神) 계산. 일간과 비교 대상 천간의 오행, 음양 관계로만 결정되는,
 * 명리학의 가장 기본적인 조견 규칙을 그대로 옮긴 것이다.
 *
 * - 같은 오행: 음양이 같으면 비견, 다르면 겁재 (비겁)
 * - 일간이 생(生)하는 오행: 음양이 같으면 식신, 다르면 상관 (식상)
 * - 일간이 극(剋)하는 오행: 음양이 같으면 편재, 다르면 정재 (재성)
 * - 일간을 극(剋)하는 오행: 음양이 같으면 편관, 다르면 정관 (관성)
 * - 일간을 생(生)하는 오행: 음양이 같으면 편인, 다르면 정인 (인성)
 */
export function tenGodBetweenStems(dayStemHanja: string, targetStemHanja: string): TenGodName {
  const dayElement = stemElement(dayStemHanja)
  const dayYinYang = stemYinYang(dayStemHanja)
  const targetElement = stemElement(targetStemHanja)
  const targetYinYang = stemYinYang(targetStemHanja)
  const sameYinYang = dayYinYang === targetYinYang

  if (targetElement === dayElement) return sameYinYang ? '비견' : '겁재'
  if (elementThatGenerates(targetElement) === dayElement) return sameYinYang ? '식신' : '상관'
  if (elementThatControls(targetElement) === dayElement) return sameYinYang ? '편재' : '정재'
  if (elementThatControls(dayElement) === targetElement) return sameYinYang ? '편관' : '정관'
  if (elementThatGenerates(dayElement) === targetElement) return sameYinYang ? '편인' : '정인'

  throw new Error(`십성 관계를 찾을 수 없습니다: ${dayStemHanja} / ${targetStemHanja}`)
}

interface HiddenStemDef {
  stem: string
  main: boolean
}

/**
 * 지장간(支藏干) 조견표. 여기(餘氣)/중기(中氣)/정기(正氣) 중 정기만 본기로
 * 보고 `main: true`로 표시한다. 통용되는 지장간표를 그대로 코드화했다
 * (예: 子-壬癸(癸 본기), 午-丙己丁(丁 본기)). 명식표의 "지장간" 보조 표시와
 * 지지의 십성 계산(본기 기준) 양쪽에 쓴다.
 */
const HIDDEN_STEMS: Record<string, HiddenStemDef[]> = {
  子: [
    { stem: '壬', main: false },
    { stem: '癸', main: true },
  ],
  丑: [
    { stem: '癸', main: false },
    { stem: '辛', main: false },
    { stem: '己', main: true },
  ],
  寅: [
    { stem: '戊', main: false },
    { stem: '丙', main: false },
    { stem: '甲', main: true },
  ],
  卯: [
    { stem: '甲', main: false },
    { stem: '乙', main: true },
  ],
  辰: [
    { stem: '乙', main: false },
    { stem: '癸', main: false },
    { stem: '戊', main: true },
  ],
  巳: [
    { stem: '戊', main: false },
    { stem: '庚', main: false },
    { stem: '丙', main: true },
  ],
  午: [
    { stem: '丙', main: false },
    { stem: '己', main: false },
    { stem: '丁', main: true },
  ],
  未: [
    { stem: '丁', main: false },
    { stem: '乙', main: false },
    { stem: '己', main: true },
  ],
  申: [
    { stem: '戊', main: false },
    { stem: '壬', main: false },
    { stem: '庚', main: true },
  ],
  酉: [
    { stem: '庚', main: false },
    { stem: '辛', main: true },
  ],
  戌: [
    { stem: '辛', main: false },
    { stem: '丁', main: false },
    { stem: '戊', main: true },
  ],
  亥: [
    { stem: '戊', main: false },
    { stem: '甲', main: false },
    { stem: '壬', main: true },
  ],
}

export function hiddenStemsOf(branchHanja: string): HiddenStemDef[] {
  const entries = HIDDEN_STEMS[branchHanja]
  if (!entries) throw new Error(`알 수 없는 지지 문자: ${branchHanja}`)
  return entries
}

export function mainHiddenStem(branchHanja: string): string {
  const entries = hiddenStemsOf(branchHanja)
  return entries.find((entry) => entry.main)?.stem ?? entries[entries.length - 1].stem
}

/** 지지의 십성은 지장간 본기(정기)를 기준으로 계산한다. */
export function tenGodOfBranch(dayStemHanja: string, branchHanja: string): TenGodName {
  return tenGodBetweenStems(dayStemHanja, mainHiddenStem(branchHanja))
}

export function hiddenStemTenGods(dayStemHanja: string, branchHanja: string): HiddenStemEntry[] {
  return hiddenStemsOf(branchHanja).map((entry) => ({
    stem: entry.stem,
    main: entry.main,
    tenGod: tenGodBetweenStems(dayStemHanja, entry.stem),
  }))
}

// lunar-javascript의 getYearDiShi() 등이 돌려주는 12운성(十二運星) 한자를
// 한국어 표기로 옮긴다. 장생 -> 목욕 -> 관대 -> 임관 -> 제왕 -> 쇠 -> 병 ->
// 사 -> 묘 -> 절 -> 태 -> 양 순서.
const TWELVE_STAGE_KO: Record<string, string> = {
  长生: '장생',
  長生: '장생',
  沐浴: '목욕',
  冠带: '관대',
  冠帶: '관대',
  临官: '임관',
  臨官: '임관',
  帝旺: '제왕',
  衰: '쇠',
  病: '병',
  死: '사',
  墓: '묘',
  绝: '절',
  絶: '절',
  胎: '태',
  养: '양',
  養: '양',
}

export function twelveStageKorean(chinese: string): string {
  return TWELVE_STAGE_KO[chinese] ?? chinese
}

const EMPTY_GROUP_COUNTS: Record<TenGodGroup, number> = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 }

/**
 * 명식 전체(년/월/일/시의 천간+지지)에서 십성을 그룹(비겁/식상/재성/관성/
 * 인성) 단위로 센다. 일간 자신(일주의 천간)은 비교 대상이 아니라서 센
 * 셈에서 뺀다.
 */
export function countTenGodGroups(myeongsik: MyeongSikDetail): Record<TenGodGroup, number> {
  const counts: Record<TenGodGroup, number> = { ...EMPTY_GROUP_COUNTS }
  const columns = [myeongsik.year, myeongsik.month, myeongsik.day, myeongsik.time].filter(
    (column): column is NonNullable<typeof column> => column !== null,
  )

  columns.forEach((column) => {
    if (column.stemTenGod) counts[TEN_GOD_GROUP[column.stemTenGod]] += 1
    counts[TEN_GOD_GROUP[column.branchTenGod]] += 1
  })

  return counts
}

const EMPTY_NAME_COUNTS: Record<TenGodName, number> = TEN_GOD_NAMES.reduce(
  (acc, name) => ({ ...acc, [name]: 0 }),
  {} as Record<TenGodName, number>,
)

/**
 * `countTenGodGroups`와 같은 규칙(일간 자신인 일주 천간은 제외)으로,
 * 그룹이 아니라 십성 이름(비견/겁재/... 10개) 단위로 센다. 성향 막대
 * (외향/내향 등) 중 "식상/편재/편관처럼 그룹을 가로지르는 조합"을 쓰는
 * 축에 필요하다.
 */
export function countTenGodNames(myeongsik: MyeongSikDetail): Record<TenGodName, number> {
  const counts: Record<TenGodName, number> = { ...EMPTY_NAME_COUNTS }
  const columns = [myeongsik.year, myeongsik.month, myeongsik.day, myeongsik.time].filter(
    (column): column is NonNullable<typeof column> => column !== null,
  )

  columns.forEach((column) => {
    if (column.stemTenGod) counts[column.stemTenGod] += 1
    counts[column.branchTenGod] += 1
  })

  return counts
}
