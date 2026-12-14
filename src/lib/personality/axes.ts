import type { ElementName, SajuResult } from '../../types'
import { countTenGodGroups, countTenGodNames } from '../saju/tenGods'
import type { PersonalityAxis, PersonalityAxisKey } from './types'

/**
 * 명식(년/월/일/시, 일간 자신의 천간은 제외)에서 뽑은 십성 그룹 합계와
 * 십성 이름별 합계, 그리고 오행 글자 수(8글자 중 몇 개인지)만으로 계산하는
 * 4개의 성향 막대. 전부 `saju.myeongsik`(지장간 본기 기준 십성)과
 * `saju.elementCounts`에서만 나오는 결정적 숫자라, 같은 명식이면 항상 같은
 * 퍼센트가 나온다(랜덤 요소 없음).
 *
 * 각 축의 공식(왼쪽 라벨의 비중 = 왼쪽 가중치 / (왼쪽 가중치 + 오른쪽
 * 가중치) * 100, 반올림):
 *
 * - 외향(왼) ↔ 내향(오): 식상+재성의 합 vs 인성+비겁의 합. 식상/재성은
 *   밖으로 표현하고 실리를 좇는 움직임, 인성/비겁은 안으로 쌓고 자기
 *   기준을 다지는 움직임이라는 통상적 해석을 그대로 썼다.
 * - 감정(왼) ↔ 이성(오): 오행 중 화(뜨거움, 표현)+수(직관, 깊은 사고)의
 *   글자 수 vs 금(원칙, 분석)+토(절차, 중심)의 글자 수.
 * - 즉흥(왼) ↔ 계획(오): 식신+상관+편재+편관의 합(변수가 많은, 상황에
 *   반응하는 십성들) vs 정관+정인+정재의 합(규칙/안정/확정을 좇는
 *   십성들).
 * - 독립(왼) ↔ 협력(오): 비겁(비견+겁재)+편관의 합(스스로 밀어붙이는
 *   힘) vs 정관+정재+인성(편인+정인)의 합(관계/제도 안에서 움직이는
 *   힘).
 *
 * 가중치 합이 0이면(아주 드물게 특정 십성이 명식에 전혀 없을 때) 중립
 * 50/50으로 둔다.
 */
function buildAxis(
  key: PersonalityAxisKey,
  leftLabel: string,
  rightLabel: string,
  leftWeight: number,
  rightWeight: number,
): PersonalityAxis {
  const total = leftWeight + rightWeight
  const leftPercent = total === 0 ? 50 : Math.round((leftWeight / total) * 100)
  const rightPercent = 100 - leftPercent
  const dominantSide: 'left' | 'right' = leftPercent >= rightPercent ? 'left' : 'right'

  return {
    key,
    leftLabel,
    rightLabel,
    leftPercent,
    rightPercent,
    dominantSide,
    dominantLabel: dominantSide === 'left' ? leftLabel : rightLabel,
    dominantPercent: dominantSide === 'left' ? leftPercent : rightPercent,
  }
}

function countOf(elementCounts: SajuResult['elementCounts'], name: ElementName): number {
  return elementCounts.find((item) => item.name === name)?.count ?? 0
}

export function computePersonalityAxes(saju: SajuResult): PersonalityAxis[] {
  const groups = countTenGodGroups(saju.myeongsik)
  const names = countTenGodNames(saju.myeongsik)

  const extroversion = buildAxis(
    'extroversion',
    '외향',
    '내향',
    groups.식상 + groups.재성,
    groups.인성 + groups.비겁,
  )

  const emotion = buildAxis(
    'emotion',
    '감정',
    '이성',
    countOf(saju.elementCounts, '화') + countOf(saju.elementCounts, '수'),
    countOf(saju.elementCounts, '금') + countOf(saju.elementCounts, '토'),
  )

  const spontaneity = buildAxis(
    'spontaneity',
    '즉흥',
    '계획',
    names.식신 + names.상관 + names.편재 + names.편관,
    names.정관 + names.정인 + names.정재,
  )

  const independence = buildAxis(
    'independence',
    '독립',
    '협력',
    groups.비겁 + names.편관,
    names.정관 + names.정재 + groups.인성,
  )

  return [extroversion, emotion, spontaneity, independence]
}
