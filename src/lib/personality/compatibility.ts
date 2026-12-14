import { branchKorean, stemKorean } from '../saju/ganzhi'
import { BRANCH_CHONG_PAIR, BRANCH_HE_PAIR } from '../saju/iljin'
import type { IljuCompatibilityHint } from './types'

/**
 * 궁합 힌트는 전부 실제 명리학 관계(천간오합, 지지육합, 지지충)에서만
 * 끌어온다. 일주 60개마다 따로 "잘 맞는 일주"를 지어내지 않고, 이
 * 일주의 천간/지지가 맺는 합/충 상대를 그대로 설명하는 방식이라 모든
 * 조합에 자동으로 적용된다.
 *
 * - 천간오합(天干五合): 甲己合土, 乙庚合金, 丙辛合水, 丁壬合木, 戊癸合火.
 * - 지지육합(地支六合)/지지충(地支沖)은 `src/lib/saju/iljin.ts`의
 *   `BRANCH_HE_PAIR`/`BRANCH_CHONG_PAIR`를 그대로 재사용해 같은 사주
 *   안에서 "오늘의 운세"가 쓰는 조견표와 어긋나지 않게 한다.
 */
const STEM_HE_PAIR: Record<string, string> = {
  甲: '己', 己: '甲',
  乙: '庚', 庚: '乙',
  丙: '辛', 辛: '丙',
  丁: '壬', 壬: '丁',
  戊: '癸', 癸: '戊',
}

export function compatibilityHintFor(stemHanja: string, branchHanja: string): IljuCompatibilityHint {
  const combineStem = STEM_HE_PAIR[stemHanja]
  const combineBranch = BRANCH_HE_PAIR[branchHanja]
  const clashBranch = BRANCH_CHONG_PAIR[branchHanja]

  const goodText = `일간이 ${stemKorean(combineStem)}(${combineStem})이거나 일지가 ${branchKorean(combineBranch)}(${combineBranch})인 일주와는 합을 이루어 편안한 궁합이다.`
  const clashText = `일지가 ${branchKorean(clashBranch)}(${clashBranch})인 일주와는 충이 강해 부딪히기 쉬운 궁합이다.`

  return { goodText, clashText }
}
