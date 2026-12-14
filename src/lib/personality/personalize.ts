import type { ElementName, SajuResult, SajuStrength, TenGodGroup } from '../../types'
import { countTenGodGroups } from '../saju/tenGods'

// 같은 일주라도 명식 전체(십성 분포, 신강/신약)가 다르면 "이럴 때 나
// 같다" 문장 중 1~2개가 조금씩 달라지게 만드는 개인화 레이어. 완전히 새
// 문장을 쓰지 않고, 일주 기본 문장 뒤에 짧은 꼬리를 덧붙이는 방식이라
// 원래 문장의 맥락은 그대로 유지된다. 전부 명식에서 결정적으로 계산되는
// 값(우세/부족 십성 그룹, 신강신약)만 쓰므로 같은 입력이면 항상 같은
// 출력이 나온다(랜덤 요소 없음).

const GROUP_PRIORITY: TenGodGroup[] = ['비겁', '식상', '재성', '관성', '인성']

const DOMINANT_GROUP_SUFFIX: Record<TenGodGroup, string> = {
  비겁: ' 요즘도 중요한 결정일수록 남의 말보다 혼자 판단하고 밀어붙이는 쪽이 편하다.',
  식상: ' 요즘도 머릿속에만 담아두면 답답해서, 말이든 결과물이든 꺼내놓아야 풀린다.',
  재성: ' 요즘도 숫자나 결과처럼 눈에 보이는 걸로 확인해야 비로소 마음이 놓인다.',
  관성: ' 요즘도 역할과 규칙이 분명해야 움직이기 편하고, 애매한 건 잘 못 견딘다.',
  인성: ' 요즘도 배우고 정리할 시간이 확보되지 않으면 쉽게 불안해진다.',
}

const MISSING_GROUP_SUFFIX: Record<TenGodGroup, string> = {
  비겁: ' 다만 혼자 다 떠안지 않으려면 의식적으로 사람에게 기대는 연습이 필요하다.',
  식상: ' 다만 속마음을 표현하는 연습을 더 해야 묵혀둔 답답함이 덜하다.',
  재성: ' 다만 숫자를 챙기는 습관을 일부러 만들어야 손해를 덜 본다.',
  관성: ' 다만 스스로 규칙을 정해두지 않으면 자꾸 느슨해진다.',
  인성: ' 다만 배우고 쉬는 시간을 일부러 떼어놓지 않으면 쉽게 지친다.',
}

const STRENGTH_SUFFIX: Record<SajuStrength, string> = {
  strong: ' 이번 생의 숙제는 오히려 힘을 빼는 연습이다.',
  weak: ' 이번 생의 숙제는 기댈 사람과 환경을 잘 고르는 것이다.',
  balanced: ' 이번 생의 숙제는 그때그때 완급을 조절하는 감각을 믿는 것이다.',
}

function pickByPriority(predicate: (group: TenGodGroup) => boolean): TenGodGroup | null {
  return GROUP_PRIORITY.find(predicate) ?? null
}

export function dominantTenGodGroup(saju: SajuResult): TenGodGroup {
  const groups = countTenGodGroups(saju.myeongsik)
  const maxCount = Math.max(...GROUP_PRIORITY.map((group) => groups[group]))
  return pickByPriority((group) => groups[group] === maxCount) ?? GROUP_PRIORITY[0]
}

export function missingTenGodGroup(saju: SajuResult): TenGodGroup | null {
  const groups = countTenGodGroups(saju.myeongsik)
  return pickByPriority((group) => groups[group] === 0)
}

export function dominantElement(saju: SajuResult): ElementName | null {
  if (saju.elementCounts.length === 0) return null
  const maxCount = Math.max(...saju.elementCounts.map((item) => item.count))
  if (maxCount === 0) return null
  return saju.elementCounts.find((item) => item.count === maxCount)?.name ?? null
}

/**
 * 일주 기본 relatable 문장 배열을 받아, 명식의 우세/부족 십성 그룹과
 * 신강/신약에 맞춰 첫 문장과 마지막 문장에 짧은 꼬리를 덧붙인다. 같은
 * 일주를 가진 두 사람이라도 이 둘이 다르면 최종 문장이 달라진다.
 */
export function personalizeRelatable(baseRelatable: string[], saju: SajuResult): string[] {
  if (baseRelatable.length === 0) return baseRelatable

  const dominant = dominantTenGodGroup(saju)
  const missing = missingTenGodGroup(saju)
  const result = [...baseRelatable]

  result[0] = `${result[0]}${DOMINANT_GROUP_SUFFIX[dominant]}`

  const lastIndex = result.length - 1
  if (lastIndex > 0) {
    const missingClause = missing ? MISSING_GROUP_SUFFIX[missing] : ''
    result[lastIndex] = `${result[lastIndex]}${missingClause}${STRENGTH_SUFFIX[saju.strength]}`
  }

  return result
}
