import type {
  ElementBalanceItem,
  ElementName,
  EnergyPhase,
  OverlayVariant,
  PalmAnalysis,
  PalmLineFeature,
  PalmLineKey,
  PalmReading,
  ReadingInputs,
  TenGodGroup,
  TextSection,
} from '../../types'
import { countTenGodGroups } from '../saju/tenGods'
import {
  DAY_MASTER_FRAGMENTS,
  ELEMENT_LABELS,
  ENERGY_PHASE_BASE,
  FATE_PRESENCE_FRAGMENTS,
  FINGER_DOMINANCE_FRAGMENTS,
  HAND_TYPE_CLOSING,
  HAND_TYPE_FRAGMENTS,
  HANDEDNESS_FRAGMENTS,
  HEAD_LIFE_JOIN_FRAGMENTS,
  LINE_CURVATURE_FRAGMENTS,
  LINE_LABELS,
  LINE_LENGTH_FRAGMENTS,
  NO_HAND_ENERGY_FRAGMENTS,
  NO_HAND_FINAL_FRAGMENTS,
  NO_HAND_STRENGTH_FRAGMENTS,
  NO_HAND_SUMMARY_FRAGMENTS,
  NO_HAND_TEMPERAMENT_FRAGMENTS,
  STRENGTH_FRAGMENTS,
  TEN_GOD_GROUP_DOMINANT_FRAGMENTS,
  TEN_GOD_GROUP_MISSING_FRAGMENTS,
  THUMB_OPENNESS_FRAGMENTS,
} from './fragments'
import { pickVariant } from './hash'

const LENGTH_ADJECTIVE = { short: '짧게 끊기는', medium: '적당히 이어지는', long: '길게 뻗는' } as const
const CURVATURE_ADJECTIVE = { straight: '곧은', curved: '완만한', wavy: '굴곡진' } as const
const LENGTH_KEYWORD = { short: '빠른 전환', medium: '균형', long: '지속력' } as const
const CURVATURE_KEYWORD = { straight: '직진형', curved: '유연함', wavy: '굴곡 흡수력' } as const

const ENERGY_PHASES: Array<'청년기' | '중년기' | '노년기'> = ['청년기', '중년기', '노년기']

/** Builds a stable seed string from everything that should affect variant picking. */
function buildSeed(inputs: ReadingInputs): string {
  const { saju, hand, lines } = inputs
  const lineSignature = (key: PalmLineKey) => {
    const feature = lines[key]
    return feature ? `${feature.lengthCategory}-${feature.curvatureCategory}` : 'none'
  }

  return [
    saju.dayMasterElement,
    saju.strength,
    saju.dominantElements.join(','),
    saju.deficientElements.join(','),
    hand ? hand.handType : 'no-hand',
    hand ? hand.fingerDominance : 'no-hand',
    hand ? hand.thumbOpenness : 'no-hand',
    hand ? hand.handedness : 'no-hand',
    lineSignature('heart'),
    lineSignature('head'),
    lineSignature('life'),
    lineSignature('fate'),
    lines.headLifeJoined ? 'joined' : 'separate',
    lines.fatePresent ? 'fate-yes' : 'fate-no',
  ].join('|')
}

function describeElementBalance(inputs: ReadingInputs): string {
  const { dominantElements, deficientElements } = inputs.saju

  const dominantText = dominantElements.length
    ? `오행 중 ${dominantElements.join('과 ')}의 기운이 두드러집니다.`
    : '오행이 한쪽으로 크게 쏠리지 않고 비교적 고르게 퍼져 있습니다.'

  const deficientText = deficientElements.length
    ? `반대로 ${deficientElements.join('과 ')}의 기운은 사주 원국에서 거의 보이지 않아, 의식적으로 보완하면 운의 폭이 넓어지는 영역입니다.`
    : '여덟 글자 안에 다섯 오행이 모두 한 번씩은 등장해, 특별히 비어 있는 기운은 없습니다.'

  return `${dominantText} ${deficientText}`
}

function describeTenGodGroups(inputs: ReadingInputs): string {
  const counts = countTenGodGroups(inputs.saju.myeongsik)
  const entries = Object.entries(counts) as Array<[TenGodGroup, number]>
  const maxCount = Math.max(...entries.map(([, count]) => count))

  const dominant = maxCount > 0 ? entries.filter(([, count]) => count === maxCount).map(([group]) => group) : []
  const missing = entries.filter(([, count]) => count === 0).map(([group]) => group)

  if (dominant.length === 0 && missing.length === 0) {
    return '십성이 비겁, 식상, 재성, 관성, 인성 다섯 갈래에 고르게 퍼져 있어, 어느 한쪽으로 치우친 기질이라기보다 상황에 따라 다른 얼굴을 꺼내 쓰는 쪽에 가깝습니다.'
  }

  const dominantText = dominant.map((group) => TEN_GOD_GROUP_DOMINANT_FRAGMENTS[group]).join(' ')
  const missingText = missing.map((group) => TEN_GOD_GROUP_MISSING_FRAGMENTS[group]).join(' ')

  return [dominantText, missingText].filter(Boolean).join(' ')
}

function buildTemperamentSummary(inputs: ReadingInputs, seed: string): TextSection[] {
  const { saju, hand } = inputs

  return [
    {
      title: '기본 기질',
      body: hand
        ? `${pickVariant(DAY_MASTER_FRAGMENTS[saju.dayMasterElement], seed, '기질-일간')} ${pickVariant(HAND_TYPE_FRAGMENTS[hand.handType], seed, '기질-손')}`
        : `${pickVariant(DAY_MASTER_FRAGMENTS[saju.dayMasterElement], seed, '기질-일간')} ${pickVariant(NO_HAND_TEMPERAMENT_FRAGMENTS, seed, '기질-손없음')}`,
    },
    {
      title: '오행 균형 추정',
      body: describeElementBalance(inputs),
    },
    {
      title: '십성으로 본 기질',
      body: describeTenGodGroups(inputs),
    },
    {
      title: '에너지 흐름',
      body: hand
        ? `${pickVariant(STRENGTH_FRAGMENTS[saju.strength], seed, '에너지-강약')} ${pickVariant(HANDEDNESS_FRAGMENTS[hand.handedness], seed, '에너지-손')}`
        : `${pickVariant(STRENGTH_FRAGMENTS[saju.strength], seed, '에너지-강약')} ${pickVariant(NO_HAND_ENERGY_FRAGMENTS, seed, '에너지-손없음')}`,
    },
    {
      title: '강점 / 약점',
      body: hand
        ? `${pickVariant(THUMB_OPENNESS_FRAGMENTS[hand.thumbOpenness], seed, '강약점-엄지')} ${pickVariant(FINGER_DOMINANCE_FRAGMENTS[hand.fingerDominance], seed, '강약점-손가락')}`
        : pickVariant(NO_HAND_STRENGTH_FRAGMENTS, seed, '강약점-손없음'),
    },
  ]
}

function lineTitle(key: PalmLineKey, feature: PalmLineFeature): string {
  return `${LENGTH_ADJECTIVE[feature.lengthCategory]} ${CURVATURE_ADJECTIVE[feature.curvatureCategory]} ${LINE_LABELS[key]}`
}

function buildLineReading(key: PalmLineKey, inputs: ReadingInputs): PalmReading | null {
  const feature = inputs.lines[key]
  if (!feature) return null

  const { saju, hand, lines } = inputs
  const sajuSentences = [LINE_CURVATURE_FRAGMENTS[key][feature.curvatureCategory]]

  if (key === 'head' || key === 'life') {
    sajuSentences.push(HEAD_LIFE_JOIN_FRAGMENTS[lines.headLifeJoined ? 'joined' : 'separate'])
  }
  if (key === 'fate') {
    sajuSentences.push(FATE_PRESENCE_FRAGMENTS[lines.fatePresent ? 'present' : 'absent'])
  }
  if (hand) {
    if (key === 'head') {
      sajuSentences.push(pickVariant(HAND_TYPE_FRAGMENTS[hand.handType], key, '두뇌선-손유형'))
    }
    if (key === 'fate') {
      sajuSentences.push(pickVariant(FINGER_DOMINANCE_FRAGMENTS[hand.fingerDominance], key, '운명선-손가락'))
    }
    if (key === 'heart') {
      sajuSentences.push(pickVariant(THUMB_OPENNESS_FRAGMENTS[hand.thumbOpenness], key, '감정선-엄지'))
    }
    if (key === 'life') {
      sajuSentences.push(pickVariant(HANDEDNESS_FRAGMENTS[hand.handedness], key, '생명선-손방향'))
    }
  }

  sajuSentences.push(
    `일간이 ${saju.dayMasterStemKorean}(${saju.dayMasterElement}, ${ELEMENT_LABELS[saju.dayMasterElement]}) 기운이라 이 흐름도 그 방향으로 함께 해석됩니다.`,
  )

  return {
    line: LINE_LABELS[key],
    title: lineTitle(key, feature),
    summary: LINE_LENGTH_FRAGMENTS[key][feature.lengthCategory],
    saju: sajuSentences.join(' '),
    keywords: [LENGTH_KEYWORD[feature.lengthCategory], CURVATURE_KEYWORD[feature.curvatureCategory], ELEMENT_LABELS[saju.dayMasterElement]],
  }
}

function buildPalmReadings(inputs: ReadingInputs): PalmReading[] {
  const keys: PalmLineKey[] = ['heart', 'head', 'life', 'fate']
  return keys.map((key) => buildLineReading(key, inputs)).filter((reading): reading is PalmReading => reading !== null)
}

function buildEnergyPhases(inputs: ReadingInputs): EnergyPhase[] {
  const { saju, hand } = inputs
  return ENERGY_PHASES.map((phase) => ({
    phase,
    text: hand
      ? `${ENERGY_PHASE_BASE[phase][saju.strength]} ${HAND_TYPE_CLOSING[hand.handType]}`
      : ENERGY_PHASE_BASE[phase][saju.strength],
  }))
}

function elementStrengthLabel(name: ElementName, inputs: ReadingInputs): string {
  const { saju } = inputs
  if (saju.deficientElements.includes(name)) return '부족'
  if (saju.dominantElements.includes(name)) return '강조'
  if (name === saju.dayMasterElement) return '일간'
  return '보통'
}

function buildElements(inputs: ReadingInputs): ElementBalanceItem[] {
  return inputs.saju.elementCounts.map((item) => ({
    name: item.name,
    label: ELEMENT_LABELS[item.name],
    strength: elementStrengthLabel(item.name, inputs),
    count: item.count,
  }))
}

function complementaryElement(dayMasterElement: ElementName): ElementName {
  // "운명적 루프": 일간을 생(生)해주는 오행, 즉 인성에 해당하는 기운을 보완 궁합으로 소개합니다.
  const generatorOf: Record<ElementName, ElementName> = { 화: '목', 토: '화', 금: '토', 수: '금', 목: '수' }
  return generatorOf[dayMasterElement]
}

function buildFinalSections(inputs: ReadingInputs, seed: string): TextSection[] {
  const { saju, hand, lines } = inputs
  const complement = complementaryElement(saju.dayMasterElement)

  const strengthLabel = saju.strength === 'strong' ? '신강' : saju.strength === 'weak' ? '신약' : '중화'
  const summary = hand
    ? `일간 ${saju.dayMasterStemKorean}(${saju.dayMasterElement}) × ${strengthLabel} × ${ELEMENT_LABELS[hand.handType === 'earth' ? '토' : hand.handType === 'air' ? '금' : hand.handType === 'fire' ? '화' : '수']} 느낌의 손, 이 셋이 겹쳐진 조합입니다. ${pickVariant(HAND_TYPE_FRAGMENTS[hand.handType], seed, '요약-손유형')}`
    : `일간 ${saju.dayMasterStemKorean}(${saju.dayMasterElement}) × ${strengthLabel}, 사주 흐름을 중심으로 정리한 조합입니다. ${pickVariant(NO_HAND_SUMMARY_FRAGMENTS, seed, '요약-손없음')}`

  const wealth = `재물운은 금(金, 판단)과 토(土, 중심)의 기운을 특히 눈여겨봅니다. ${
    saju.deficientElements.includes('금') || saju.deficientElements.includes('토')
      ? '지금 사주에는 그 기운이 약해, 손해를 빠르게 인정하고 구조를 바꾸는 판단이 느릴 수 있습니다. 숫자를 정기적으로 점검하는 습관이 안전망이 됩니다.'
      : '사주 안에서 그 기운이 살아 있어, 손해 보는 구조를 오래 끌고 가지 않는 편입니다.'
  }${
    hand
      ? ` ${hand.handType === 'earth' ? '토형 손답게 눈에 보이는 결과물로 자산을 쌓는 쪽이 체질에 맞습니다.' : hand.handType === 'air' ? '금형 손답게 숫자와 계약 조건을 꼼꼼히 따질수록 돈이 덜 샙니다.' : hand.handType === 'fire' ? '화형 손답게 충동적인 결제가 돈이 새는 구멍이 되기 쉬우니 주의가 필요합니다.' : '수형 손답게 분위기에 휩쓸린 소비보다 미리 정해둔 기준이 도움이 됩니다.'}`
      : ''
  }`

  const heartFeature = lines.heart
  const love = `연애운은 ${hand ? '감정선과 엄지 벌어짐을 함께 봅니다.' : '감정선의 흐름을 중심으로 봅니다.'} ${
    heartFeature ? LINE_CURVATURE_FRAGMENTS.heart[heartFeature.curvatureCategory] : '이번에는 감정선을 따로 그리지 않아 손금 쪽 신호는 생략하고 사주 쪽 흐름만 반영합니다.'
  }${hand ? ` ${THUMB_OPENNESS_FRAGMENTS[hand.thumbOpenness][0]}` : ''} ${saju.strength === 'weak' ? '신약한 일간일수록 관계에서 받는 지지가 운에 크게 작용하니, 일방적으로 맞춰주기보다 서로 기대는 균형이 중요합니다.' : '스스로 중심이 뚜렷한 만큼, 상대의 속도를 존중해주는 연습이 관계를 더 길게 만듭니다.'}`

  const headFeature = lines.head
  const fateFeature = lines.fate
  const career = `직장운과 커리어운은 두뇌선과 운명선, 그리고 일간의 강약을 함께 봅니다. ${
    headFeature ? LINE_LENGTH_FRAGMENTS.head[headFeature.lengthCategory] : ''
  } ${
    lines.fatePresent && fateFeature
      ? LINE_LENGTH_FRAGMENTS.fate[fateFeature.lengthCategory]
      : FATE_PRESENCE_FRAGMENTS.absent
  } ${saju.strength === 'strong' ? '추진력은 충분하니, 혼자 다 떠안기보다 권한과 역할을 나누는 쪽이 번아웃을 줄여줍니다.' : saju.strength === 'weak' ? '좋은 동료, 좋은 조직을 만나는 것이 커리어의 절반입니다. 이직을 고민 중이라면 사람과 구조를 가장 먼저 보세요.' : '밀어붙일 때와 맞출 때를 번갈아 쓰는 감각이 이미 있으니, 그 감각을 믿어도 됩니다.'}`

  const deficientText = saju.deficientElements.length
    ? `사주에 ${saju.deficientElements.join(', ')} 기운이 비어 있어, 그 영역에서 쉽게 지치거나 균형을 잃을 수 있습니다.`
    : '오행이 고르게 분포해 극단적으로 취약한 영역은 적은 편입니다.'
  const caution = `${deficientText} ${
    lines.linesTracedCount === 0
      ? '이번에는 손금을 직접 그리지 않아 사주 쪽 신호 위주로만 안내했습니다. 손금까지 추가하면 더 촘촘한 리딩을 받을 수 있습니다.'
      : '손금에서 유난히 굴곡지거나 짧게 끊긴 선이 있었다면, 그 영역에서 변화의 폭이 크다는 신호로 받아들이고 미리 완충 장치를 마련해두는 편이 좋습니다.'
  }`

  const loop = `궁합으로 눈여겨볼 기운은 ${complement}(${ELEMENT_LABELS[complement]})입니다. 일간 ${saju.dayMasterElement}을(를) 직접 생(生)해주는 오행이라, 이 기운이 강한 사람이나 환경을 만나면 같은 사주라도 운이 한결 수월하게 풀리는 편입니다.${
    hand
      ? ` 손 쪽에서는 ${
          hand.handType === 'earth' ? '금형이나 수형처럼 섬세하게 계획을 짜주는 쪽' : hand.handType === 'air' ? '화형이나 토형처럼 일단 실행하고 현장에서 조율해주는 쪽' : hand.handType === 'fire' ? '금형이나 토형처럼 속도를 따라오며 기록과 정리를 맡아주는 쪽' : '화형이나 토형처럼 결정을 당겨주는 쪽'
        }과 팀을 이루면 궁합이 좋습니다.`
      : ''
  }`

  return [
    { title: '한 줄 요약', body: summary },
    { title: '재물운', body: wealth },
    { title: '연애운', body: love },
    { title: '직장운', body: career },
    { title: '주의사항', body: caution },
    { title: '운명적 루프', body: loop },
  ].map((section) => ({ ...section, body: section.body.trim() }))
}

function buildFinalReading(inputs: ReadingInputs, seed: string): string {
  const { saju, hand } = inputs

  return [
    pickVariant(DAY_MASTER_FRAGMENTS[saju.dayMasterElement], seed, '종합-일간'),
    pickVariant(STRENGTH_FRAGMENTS[saju.strength], seed, '종합-강약'),
    hand
      ? pickVariant(HAND_TYPE_FRAGMENTS[hand.handType], seed, '종합-손유형')
      : pickVariant(NO_HAND_FINAL_FRAGMENTS, seed, '종합-손없음'),
    inputs.lines.linesTracedCount > 0
      ? `직접 그린 손금 ${inputs.lines.linesTracedCount}개 선까지 더해 읽으면, ${
          inputs.lines.headLifeJoined ? '신중하게 재보고 움직이는 결과, 과 ' : '독립적으로 치고 나가는 결과, 과 '
        }${inputs.lines.fatePresent ? '스스로 방향을 설계하려는 의지' : '상황에 맞춰 유연하게 방향을 바꾸는 태도'}가 사주 쪽 기질과 비슷한 결을 그립니다.`
      : hand
        ? '이번에는 손금을 따로 그리지 않아, 사주와 손 모양만으로 전체 흐름을 정리했습니다.'
        : '이번에는 손금도, 손 모양도 없이 사주 흐름만으로 전체를 정리했습니다.',
  ].join(' ')
}

export function pickOverlayVariant(inputs: ReadingInputs, seed: string): OverlayVariant {
  const variants: OverlayVariant[] = ['longLife', 'lateBloom', 'reversal']
  return pickVariant(variants, seed, `overlay-${inputs.saju.strength}`)
}

/**
 * Pure, deterministic composition of a full PalmAnalysis report from the
 * saju calculation, the detected hand features, and the traced palm line
 * features. Same `inputs` -> same output, always.
 */
export function generateResult(inputs: ReadingInputs): PalmAnalysis {
  const seed = buildSeed(inputs)

  return {
    temperamentSummary: buildTemperamentSummary(inputs, seed),
    palmReadings: buildPalmReadings(inputs),
    energyPhases: buildEnergyPhases(inputs),
    elements: buildElements(inputs),
    finalReading: buildFinalReading(inputs, seed),
    finalSections: buildFinalSections(inputs, seed),
    overlayVariant: pickOverlayVariant(inputs, seed),
  }
}
