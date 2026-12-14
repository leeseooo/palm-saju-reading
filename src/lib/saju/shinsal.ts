import type { GanZhiDisplay, SajuResult, ShinsalItem } from '../../types'

/**
 * lunar-javascript는 명식(사주 원국) 단위의 신살(神殺) 계산을 제공하지
 * 않는다(날짜 하나짜리 황도/흑도 길흉 정도만 있다). 그래서 통용되는
 * 신살 조견표를 직접 코드화했다. 기준은 다음과 같다.
 *
 * - 천을귀인(天乙貴人): 일간 기준. 甲戊庚→丑未, 乙己→子申, 丙丁→亥酉,
 *   辛→寅午, 壬癸→卯巳. 네 지지(년/월/일/시) 중 하나라도 해당하면 성립.
 * - 도화살(桃花殺), 역마살(驛馬殺), 화개살(華蓋殺): 년지와 일지를 기준으로
 *   삼합(三合) 조(寅午戌, 巳酉丑, 申子辰, 亥卯未)를 찾고, 그 조에 정해진
 *   한 글자가 명식 어딘가에 있으면 성립. 삼합조의 왕지(旺支) 바로 앞
 *   글자가 도화, 생지(生支)를 충(沖)하는 글자가 역마, 삼합조 자신의
 *   고지(庫支)가 화개다.
 * - 문창귀인(文昌貴人), 양인(羊刃)(둘 다 보조 신살): 일간 기준 조견표.
 */
const CHEON_EUL_BY_STEM: Record<string, string[]> = {
  甲: ['丑', '未'],
  戊: ['丑', '未'],
  庚: ['丑', '未'],
  乙: ['子', '申'],
  己: ['子', '申'],
  丙: ['亥', '酉'],
  丁: ['亥', '酉'],
  辛: ['寅', '午'],
  壬: ['卯', '巳'],
  癸: ['卯', '巳'],
}

interface SamhapGroup {
  members: string[]
  dohwa: string
  yeokma: string
  hwagae: string
}

const SAMHAP_GROUPS: SamhapGroup[] = [
  { members: ['寅', '午', '戌'], dohwa: '卯', yeokma: '申', hwagae: '戌' },
  { members: ['巳', '酉', '丑'], dohwa: '午', yeokma: '亥', hwagae: '丑' },
  { members: ['申', '子', '辰'], dohwa: '酉', yeokma: '寅', hwagae: '辰' },
  { members: ['亥', '卯', '未'], dohwa: '子', yeokma: '巳', hwagae: '未' },
]

const MUNCHANG_BY_STEM: Record<string, string> = {
  甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申',
  己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯',
}

// 양인은 일간이 양간(甲丙戊庚壬)일 때만 쓴다. 음간에는 전통적으로 양인을
// 두지 않는 조견표를 그대로 따른다.
const YANGIN_BY_STEM: Record<string, string> = {
  甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子',
}

function groupOf(branch: string): SamhapGroup | undefined {
  return SAMHAP_GROUPS.find((group) => group.members.includes(branch))
}

function branchesOf(saju: SajuResult): string[] {
  const pillars: Array<GanZhiDisplay | null> = [
    saju.pillars.year,
    saju.pillars.month,
    saju.pillars.day,
    saju.pillars.time,
  ]
  return pillars.filter((pillar): pillar is GanZhiDisplay => pillar !== null).map((pillar) => pillar.hanja[1])
}

export function computeShinsal(saju: SajuResult): ShinsalItem[] {
  const branches = branchesOf(saju)
  const dayStem = saju.dayMasterStemHanja
  const yearBranch = saju.pillars.year.hanja[1]
  const dayBranch = saju.pillars.day.hanja[1]
  const includesTarget = (target: string | undefined) => target !== undefined && branches.includes(target)

  const items: ShinsalItem[] = []

  const cheonEulBranches = CHEON_EUL_BY_STEM[dayStem] ?? []
  if (branches.some((branch) => cheonEulBranches.includes(branch))) {
    items.push({
      key: 'cheonEulGwiin',
      label: '천을귀인',
      hanja: '天乙貴人',
      phrase: '천을귀인이 있다: 중요한 순간마다 도와주는 사람이 나타난다.',
    })
  }

  const yearGroup = groupOf(yearBranch)
  const dayGroup = groupOf(dayBranch)

  if (includesTarget(yearGroup?.dohwa) || includesTarget(dayGroup?.dohwa)) {
    items.push({
      key: 'dohwa',
      label: '도화살',
      hanja: '桃花殺',
      phrase: '도화살이 있다: 사람을 끄는 힘이 있다.',
    })
  }

  if (includesTarget(yearGroup?.yeokma) || includesTarget(dayGroup?.yeokma)) {
    items.push({
      key: 'yeokma',
      label: '역마살',
      hanja: '驛馬殺',
      phrase: '역마살이 있다: 움직이고 이동할수록 운이 트인다.',
    })
  }

  if (includesTarget(yearGroup?.hwagae) || includesTarget(dayGroup?.hwagae)) {
    items.push({
      key: 'hwagae',
      label: '화개살',
      hanja: '華蓋殺',
      phrase: '화개살이 있다: 혼자 몰두할 때 깊어지는 재능이 있다.',
    })
  }

  const munchangBranch = MUNCHANG_BY_STEM[dayStem]
  if (munchangBranch && branches.includes(munchangBranch)) {
    items.push({
      key: 'munChangGwiin',
      label: '문창귀인',
      hanja: '文昌貴人',
      phrase: '문창귀인이 있다: 글과 공부로 풀리는 운이 있다.',
    })
  }

  const yanginBranch = YANGIN_BY_STEM[dayStem]
  if (yanginBranch && branches.includes(yanginBranch)) {
    items.push({
      key: 'yangin',
      label: '양인살',
      hanja: '羊刃殺',
      phrase: '양인살이 있다: 밀어붙이는 힘이 세니 속도 조절이 필요하다.',
    })
  }

  return items
}
