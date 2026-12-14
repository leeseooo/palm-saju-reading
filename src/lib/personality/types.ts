// MBTI 결과지처럼 리포트 맨 앞에 보여줄 "사주 성향" 섹션의 타입 정의.
// 전부 saju.lib/saju 쪽 계산 결과(명식, 십성, 오행 카운트)만 입력으로 받는
// 순수 데이터 타입이라 손 인식/손금 쪽 코드와는 의존 관계가 없다.
import type { ElementName, TenGodGroup } from '../../types'

/** 60갑자 일주 하나에 대한 고정 콘텐츠(한자/한글 표기 제외하면 전부 수작업 데이터). */
export interface IljuTypeContent {
  /** 두 글자 일주 한자, 예: '戊午'. 60갑자 순서의 키로 쓴다. */
  hanja: string
  /** 일간/일지 이미지를 결합한, 짧고 구체적인 타입 이름. 예: '한낮의 큰 산'. */
  typeName: string
  /** 한 줄 요약. */
  essence: string
  /** 정확히 3개의 짧은 키워드. */
  keywords: [string, string, string]
  /** "이럴 때 나 같다" 식의 구체적인 공감 문장 3~4개. */
  relatable: string[]
  /** 강점 한 줄. */
  strengthLine: string
  /** 약점(또는 주의점) 한 줄. */
  weaknessLine: string
}

/** 궁합 힌트. 실제 천간합/지지육합/지지충 관계에서만 도출한다(창작 아님). */
export interface IljuCompatibilityHint {
  /** 잘 맞는 일주를 설명하는 한 문장. */
  goodText: string
  /** 부딪히기 쉬운 일주를 설명하는 한 문장. */
  clashText: string
}

/** 화면에 보여줄, 한글 표기/궁합 힌트까지 합쳐진 완성형 일주 타입. */
export interface IljuType extends IljuTypeContent {
  /** 예: '무오일주'. */
  koreanReading: string
  compatibility: IljuCompatibilityHint
}

export type PersonalityAxisKey = 'extroversion' | 'emotion' | 'spontaneity' | 'independence'

export interface PersonalityAxis {
  key: PersonalityAxisKey
  /** 축의 왼쪽(예: 외향)에 해당하는 한글 라벨. */
  leftLabel: string
  /** 축의 오른쪽(예: 내향)에 해당하는 한글 라벨. */
  rightLabel: string
  /** 0~100, leftPercent + rightPercent === 100. */
  leftPercent: number
  rightPercent: number
  dominantSide: 'left' | 'right'
  dominantLabel: string
  dominantPercent: number
}

export interface PersonalityResult {
  iljuType: IljuType
  axes: PersonalityAxis[]
  /** 명식 기반으로 1~2문장이 개인화된 relatable 문장. */
  relatable: string[]
  dominantGroup: TenGodGroup
  missingGroup: TenGodGroup | null
  dominantElement: ElementName | null
}
