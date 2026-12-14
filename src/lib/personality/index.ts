import type { SajuResult } from '../../types'
import { computePersonalityAxes } from './axes'
import { getIljuType } from './iljuTypes'
import { dominantElement, dominantTenGodGroup, missingTenGodGroup, personalizeRelatable } from './personalize'
import type { PersonalityResult } from './types'

export * from './types'
export { computePersonalityAxes } from './axes'
export { allIljuContents, getIljuType } from './iljuTypes'
export { compatibilityHintFor } from './compatibility'
export {
  dominantElement,
  dominantTenGodGroup,
  missingTenGodGroup,
  personalizeRelatable,
} from './personalize'

/** 리포트 맨 앞 "성향 결과" 섹션에 필요한 모든 걸 한 번에 계산한다. */
export function buildPersonalityResult(saju: SajuResult): PersonalityResult {
  const iljuType = getIljuType(saju.pillars.day.hanja)

  return {
    iljuType,
    axes: computePersonalityAxes(saju),
    relatable: personalizeRelatable(iljuType.relatable, saju),
    dominantGroup: dominantTenGodGroup(saju),
    missingGroup: missingTenGodGroup(saju),
    dominantElement: dominantElement(saju),
  }
}
