import { Solar } from 'lunar-javascript'
import type { IljinResult, SajuResult, TenGodGroup, TenGodName } from '../../types'
import { pickVariant } from '../resultGenerator/hash'
import { toGanZhiDisplay } from './ganzhi'
import { TEN_GOD_GROUP, tenGodBetweenStems } from './tenGods'

// 지지 육합(六合)과 충(沖) 조견표. 오늘의 일지가 평소(사주 원국) 일지와
// 합을 이루는지 충을 이루는지만 간단히 본다.
export const BRANCH_HE_PAIR: Record<string, string> = {
  子: '丑', 丑: '子', 寅: '亥', 亥: '寅', 卯: '戌', 戌: '卯',
  辰: '酉', 酉: '辰', 巳: '申', 申: '巳', 午: '未', 未: '午',
}

export const BRANCH_CHONG_PAIR: Record<string, string> = {
  子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅',
  卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳',
}

const TIME_RANGE_LABEL: Record<string, string> = {
  子: '23시~01시(자시)', 丑: '01시~03시(축시)', 寅: '03시~05시(인시)', 卯: '05시~07시(묘시)',
  辰: '07시~09시(진시)', 巳: '09시~11시(사시)', 午: '11시~13시(오시)', 未: '13시~15시(미시)',
  申: '15시~17시(신시)', 酉: '17시~19시(유시)', 戌: '19시~21시(술시)', 亥: '21시~23시(해시)',
}

const KEYWORD: Record<TenGodName, string> = {
  비견: '주관', 겁재: '승부', 식신: '여유', 상관: '표현', 편재: '기회',
  정재: '안정', 편관: '긴장', 정관: '책임', 편인: '직관', 정인: '휴식',
}

const READING_FRAGMENTS: Record<TenGodGroup, string[]> = {
  비겁: ['오늘은 남의 말보다 스스로의 판단이 더 믿을 만한 날이다.'],
  식상: ['오늘은 머릿속 생각을 입 밖으로 꺼내면 오히려 풀리는 날이다.'],
  재성: ['오늘은 돈이나 결과물처럼 눈에 보이는 것에 운이 따르는 날이다.'],
  관성: ['오늘은 맡은 역할과 책임을 다하면 평판이 따라오는 날이다.'],
  인성: ['오늘은 무리하지 않고 배우거나 쉬어가는 쪽이 유리한 날이다.'],
}

/**
 * 오늘의 운세(일진)를 계산한다. 날짜는 반드시 로컬 시각(`Date#getFullYear`
 * 등)으로 읽어야 한다. `toISOString()`은 UTC로 변환되면서 자정 근처에서
 * 날짜가 하루 밀리는 경우가 있기 때문이다.
 */
export function computeIljin(saju: SajuResult, now: Date = new Date()): IljinResult {
  const solar = Solar.fromYmdHms(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  )
  const eightChar = solar.getLunar().getEightChar()
  const stemHanja = eightChar.getDayGan()
  const branchHanja = eightChar.getDayZhi()
  const pillar = toGanZhiDisplay(stemHanja, branchHanja)

  const stemTenGod = tenGodBetweenStems(saju.dayMasterStemHanja, stemHanja)
  const group = TEN_GOD_GROUP[stemTenGod]

  const userDayBranch = saju.pillars.day.hanja[1]
  let branchRelation: '합' | '충' | null = null
  if (BRANCH_HE_PAIR[userDayBranch] === branchHanja) branchRelation = '합'
  else if (BRANCH_CHONG_PAIR[userDayBranch] === branchHanja) branchRelation = '충'

  const seed = `${pillar.hanja}-${saju.dayMasterStemHanja}-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
  const base = pickVariant(READING_FRAGMENTS[group], seed, 'iljin')
  const relationText =
    branchRelation === '합'
      ? ' 평소의 나와 합이 맞아 일이 매끄럽게 풀릴 가능성이 크다.'
      : branchRelation === '충'
        ? ' 평소의 나와 부딪히는 기운이라 평소보다 속도를 늦추는 편이 안전하다.'
        : ''

  const goodBranch = BRANCH_HE_PAIR[branchHanja]

  return {
    pillar,
    stemTenGod,
    branchRelation,
    keyword: KEYWORD[stemTenGod],
    reading: `${base}${relationText}`,
    goodHourRange: goodBranch ? TIME_RANGE_LABEL[goodBranch] : null,
  }
}
