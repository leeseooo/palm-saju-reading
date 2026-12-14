import type { MyeongSikColumn, MyeongSikDetail } from '../../types'
import { hiddenStemTenGods, tenGodBetweenStems, tenGodOfBranch } from './tenGods'

export interface PillarHanja {
  stem: string
  branch: string
}

function buildColumn(dayStemHanja: string, pillar: PillarHanja, isDayColumn: boolean): MyeongSikColumn {
  return {
    stemTenGod: isDayColumn ? null : tenGodBetweenStems(dayStemHanja, pillar.stem),
    branchTenGod: tenGodOfBranch(dayStemHanja, pillar.branch),
    hiddenStems: hiddenStemTenGods(dayStemHanja, pillar.branch),
    twelveStage: null,
  }
}

/**
 * 명식표 한 칸(년주/월주/일주/시주)의 십성, 지장간 상세를 전부 계산한다.
 * 일주의 천간은 일간 자신이라 십성이 아니라 일원(日元)/본원으로 표시해야
 * 하므로 `stemTenGod: null`로 비워두고, 실제 "일원" 라벨은 UI에서 붙인다.
 */
export function buildMyeongSikDetail(
  dayStemHanja: string,
  pillars: { year: PillarHanja; month: PillarHanja; day: PillarHanja; time: PillarHanja | null },
): MyeongSikDetail {
  return {
    year: buildColumn(dayStemHanja, pillars.year, false),
    month: buildColumn(dayStemHanja, pillars.month, false),
    day: buildColumn(dayStemHanja, pillars.day, true),
    time: pillars.time ? buildColumn(dayStemHanja, pillars.time, false) : null,
  }
}
