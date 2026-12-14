import type { DaeunDecade, DaeunPhase, DaeunResult, SajuResult, TenGodGroup } from '../../types'
import { pickVariant } from '../resultGenerator/hash'
import { buildSolar } from './computeSaju'
import { toGanZhiDisplay } from './ganzhi'
import { TEN_GOD_GROUP, tenGodBetweenStems, tenGodOfBranch } from './tenGods'

// getDaYun(n)의 index 0은 출생부터 대운이 시작되기 전까지의 구간이라 간지가
// 없다. 실제 10년 단위 대운은 index 1부터다. 8개 구간(약 80년)까지 보여준다.
const DECADE_COUNT = 8

const PHASE_FRAGMENTS: Record<DaeunPhase, Record<TenGodGroup, string[]>> = {
  past: {
    비겁: ['이 시기에는 스스로 판단하고 밀어붙이는 힘이 두드러졌을 가능성이 크다. 그 경험이 지금의 추진력으로 남아 있다.'],
    식상: ['이 시기에는 생각이나 재능을 밖으로 꺼내 보이는 쪽에 에너지가 쏠렸을 수 있다. 그때 벌여둔 일이 지금도 흔적을 남긴다.'],
    재성: ['이 시기에는 돈이나 눈에 보이는 성과를 좇는 흐름이었을 수 있다. 그 과정에서 환경이 크게 바뀌었을 가능성이 있다.'],
    관성: ['이 시기에는 책임이나 평판, 소속 같은 바깥의 틀에 맞추는 일이 많았을 수 있다. 그 압박이 지금의 단단함으로 남아 있다.'],
    인성: ['이 시기에는 배우거나 누군가에게 기대어 보호받는 쪽에 가까웠을 수 있다. 그 자산이 지금도 든든한 뿌리가 된다.'],
  },
  current: {
    비겁: ['지금은 자기 주관과 승부욕이 또렷하게 드러나는 구간이다. 혼자 결정하는 일이 자연스럽게 늘어난다.'],
    식상: ['지금은 생각과 재능을 적극적으로 표현하고 싶어지는 구간이다. 새로운 시도가 자연스럽게 따라온다.'],
    재성: ['지금은 돈과 실질적인 성과에 관심이 쏠리는 구간이다. 숫자를 자주 챙기는 습관이 도움이 된다.'],
    관성: ['지금은 책임과 역할이 무거워지는 구간이다. 평판과 소속이 중요한 화두로 떠오른다.'],
    인성: ['지금은 배우고 정리하고 누군가의 도움을 받아들이기 좋은 구간이다. 조급해하지 않아도 된다.'],
  },
  future: {
    비겁: ['앞으로는 스스로 판단하는 힘이 더 필요해지는 흐름이다. 미리 결정권을 넓혀두면 수월하게 지나간다.'],
    식상: ['앞으로는 표현하고 벌이는 쪽에 기회가 열리는 흐름이다. 미뤄둔 시도를 더 늦출 필요는 없다.'],
    재성: ['앞으로는 성과와 자산을 챙기기 좋은 흐름이 다가온다. 미리 계획을 세워두면 유리하다.'],
    관성: ['앞으로는 책임과 역할이 커지는 흐름이다. 신뢰와 평판을 미리 쌓아두면 든든하다.'],
    인성: ['앞으로는 배움과 재정비가 필요한 흐름이 다가온다. 쉬어가는 구간으로 받아들여도 괜찮다.'],
  },
}

function phaseOf(currentAge: number, startAge: number, endAge: number): DaeunPhase {
  if (currentAge > endAge) return 'past'
  if (currentAge >= startAge) return 'current'
  return 'future'
}

function buildReading(group: TenGodGroup, phase: DaeunPhase, seed: string): string {
  return pickVariant(PHASE_FRAGMENTS[phase][group], seed, 'daeun')
}

/**
 * 대운 타임라인을 계산한다. lunar-javascript의 `EightChar.getYun(gender)`가
 * 순행/역행 여부와 대운 시작 나이, 10년 단위 간지를 모두 계산해준다
 * (연간 음양 + 성별로 순행/역행이 정해지고, 다음/이전 절기까지의 거리로
 * 대운 시작 나이가 정해지는 전통 방식 그대로다). 이 함수는 그 위에 십성
 * 해석과 과거/현재/미래 구간 판정만 덧붙인다.
 */
export function computeDaeun(saju: SajuResult, today: Date = new Date()): DaeunResult {
  const genderNumber = saju.input.gender === 'male' ? 1 : 0
  const solar = buildSolar(saju.input)
  const eightChar = solar.getLunar().getEightChar()
  const yun = eightChar.getYun(genderNumber)

  const birthYear = solar.getYear()
  // 사주 만세력에서 대운 나이를 셀 때 쓰는 방식: 현재 연도 - 출생 연도 + 1.
  const currentAge = today.getFullYear() - birthYear + 1

  const dayStemHanja = saju.dayMasterStemHanja
  const rawDecades = yun.getDaYun(DECADE_COUNT + 1).filter((decade) => decade.getIndex() >= 1)

  const decades: DaeunDecade[] = rawDecades.map((decade) => {
    const ganzhiStr = decade.getGanZhi()
    const stemHanja = ganzhiStr[0]
    const branchHanja = ganzhiStr[1]
    const ganzhi = toGanZhiDisplay(stemHanja, branchHanja)
    const stemTenGod = tenGodBetweenStems(dayStemHanja, stemHanja)
    const branchTenGod = tenGodOfBranch(dayStemHanja, branchHanja)
    const startAge = decade.getStartAge()
    const endAge = decade.getEndAge()
    const phase = phaseOf(currentAge, startAge, endAge)
    const group = TEN_GOD_GROUP[branchTenGod]

    return {
      index: decade.getIndex(),
      startAge,
      endAge,
      startYear: decade.getStartYear(),
      endYear: decade.getEndYear(),
      ganzhi,
      stemTenGod,
      branchTenGod,
      phase,
      reading: buildReading(group, phase, `${ganzhiStr}-${decade.getIndex()}`),
    }
  })

  return {
    forward: yun.isForward(),
    startAge: decades[0]?.startAge ?? 0,
    decades,
  }
}
