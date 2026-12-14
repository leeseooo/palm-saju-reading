import type { RefObject, ReactNode } from 'react'

export type OverlayVariant = 'longLife' | 'lateBloom' | 'reversal'
export type PalmLineKey = 'heart' | 'head' | 'life' | 'fate'
export type ElementName = '목' | '화' | '토' | '금' | '수'
export type ExportImageFormat = 'png' | 'jpg'

export interface TextSection {
  title: string
  body: string
}

export interface PalmReading {
  line: string
  title: string
  summary: string
  saju: string
  keywords: string[]
}

export interface EnergyPhase {
  phase: string
  text: string
}

export interface ElementBalanceItem {
  name: ElementName
  label: string
  strength: string
  /** How many of the eight saju characters carry this element (0-8). */
  count: number
}

export interface PalmAnalysis {
  temperamentSummary: TextSection[]
  palmReadings: PalmReading[]
  energyPhases: EnergyPhase[]
  elements: ElementBalanceItem[]
  finalReading: string
  finalSections: TextSection[]
  overlayVariant: OverlayVariant
}

export interface PalmLineCalibration {
  scaleX: number
  scaleY: number
  shiftX: number
  shiftY: number
  edgeWeight: number
}

export interface PalmPoint {
  x: number
  y: number
}

export type PalmLinePoints = Record<PalmLineKey, PalmPoint[]>

export interface PalmLinePrediction {
  source: 'manual-label' | 'model'
  lines: Partial<PalmLinePoints>
}

export interface CardProps {
  children: ReactNode
  className?: string
}

export type ReportRef = RefObject<HTMLDivElement | null>
export type InterpretationRef = RefObject<HTMLElement | null>

// ---------------------------------------------------------------------------
// 사주 (four pillars)
// ---------------------------------------------------------------------------

export type CalendarType = 'solar' | 'lunar'
export type Gender = 'male' | 'female'
export type SajuStrength = 'strong' | 'weak' | 'balanced'

export interface SajuInput {
  year: number
  month: number
  day: number
  /** Only meaningful when calendarType === 'lunar'. */
  isLeapMonth: boolean
  calendarType: CalendarType
  /** 0-23, or null when the birth time is unknown ("모름"). */
  hour: number | null
  minute: number
  gender: Gender
  /** KST(동경 135도) 대신 한반도 평균 태양시를 쓰기 위해 -30분 보정할지 여부. */
  applySolarTimeCorrection: boolean
  /** 감정서에 쓸 호칭. 비어 있으면 "귀하"로 표시한다. */
  name?: string
}

// ---------------------------------------------------------------------------
// 십성(十神) / 지장간(支藏干) / 명식 상세
// ---------------------------------------------------------------------------

export const TEN_GOD_NAMES = [
  '비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인',
] as const
export type TenGodName = (typeof TEN_GOD_NAMES)[number]
export type TenGodGroup = '비겁' | '식상' | '재성' | '관성' | '인성'

export interface HiddenStemEntry {
  stem: string
  /** 지장간 중 정기(본기) 여부. */
  main: boolean
  tenGod: TenGodName
}

export interface MyeongSikColumn {
  /** 일주의 천간(일간 자신)인 경우 null이다. 일원/본원으로 따로 표시한다. */
  stemTenGod: TenGodName | null
  branchTenGod: TenGodName
  hiddenStems: HiddenStemEntry[]
  /** 12운성(장생~양). 계산하지 않는 경우 null. */
  twelveStage: string | null
}

export interface MyeongSikDetail {
  year: MyeongSikColumn
  month: MyeongSikColumn
  day: MyeongSikColumn
  /** 시주를 모르면 null. */
  time: MyeongSikColumn | null
}

export interface GanZhiDisplay {
  hanja: string
  korean: string
  stemElement: ElementName
  branchElement: ElementName
}

export interface SajuPillars {
  year: GanZhiDisplay
  month: GanZhiDisplay
  day: GanZhiDisplay
  /** null when the birth time is unknown. */
  time: GanZhiDisplay | null
}

export interface ElementCount {
  name: ElementName
  count: number
}

export interface SajuResult {
  input: SajuInput
  pillars: SajuPillars
  dayMasterElement: ElementName
  dayMasterStemKorean: string
  dayMasterStemHanja: string
  elementCounts: ElementCount[]
  dominantElements: ElementName[]
  deficientElements: ElementName[]
  strength: SajuStrength
  myeongsik: MyeongSikDetail
}

// ---------------------------------------------------------------------------
// 손 인식 (hand landmark features)
// ---------------------------------------------------------------------------

export type Handedness = 'left' | 'right'
export type HandType = 'earth' | 'air' | 'fire' | 'water'

export interface Landmark {
  x: number
  y: number
  z?: number
}

export interface HandFeatures {
  handedness: Handedness
  palmRatio: number
  handType: HandType
  indexRingRatio: number
  fingerDominance: 'index' | 'ring' | 'balanced'
  thumbSpreadDeg: number
  thumbOpenness: 'open' | 'narrow' | 'balanced'
}

export type HandDetectionStatus = 'idle' | 'loading' | 'detecting' | 'detected' | 'not-found' | 'error'

// ---------------------------------------------------------------------------
// 손금 라인 특징 (traced palm line features)
// ---------------------------------------------------------------------------

export type LineLengthCategory = 'short' | 'medium' | 'long'
export type LineCurvatureCategory = 'straight' | 'curved' | 'wavy'

export interface PalmLineFeature {
  length: number
  curvature: number
  lengthCategory: LineLengthCategory
  curvatureCategory: LineCurvatureCategory
}

export interface PalmLineFeatureSet {
  heart: PalmLineFeature | null
  head: PalmLineFeature | null
  life: PalmLineFeature | null
  fate: PalmLineFeature | null
  headLifeJoined: boolean
  fatePresent: boolean
  linesTracedCount: number
}

// ---------------------------------------------------------------------------
// 종합 리딩 입력 (what the result generator consumes)
// ---------------------------------------------------------------------------

export interface ReadingInputs {
  saju: SajuResult
  /** null when the user skipped the photo, or MediaPipe found no hand. */
  hand: HandFeatures | null
  lines: PalmLineFeatureSet
}

// ---------------------------------------------------------------------------
// 대운(大運) 타임라인
// ---------------------------------------------------------------------------

export type DaeunPhase = 'past' | 'current' | 'future'

export interface DaeunDecade {
  index: number
  startAge: number
  endAge: number
  startYear: number
  endYear: number
  ganzhi: GanZhiDisplay
  stemTenGod: TenGodName
  branchTenGod: TenGodName
  phase: DaeunPhase
  reading: string
}

export interface DaeunResult {
  forward: boolean
  startAge: number
  decades: DaeunDecade[]
}

// ---------------------------------------------------------------------------
// 오늘의 운세 (일진)
// ---------------------------------------------------------------------------

export interface IljinResult {
  pillar: GanZhiDisplay
  stemTenGod: TenGodName
  branchRelation: '합' | '충' | null
  keyword: string
  reading: string
  goodHourRange: string | null
}

// ---------------------------------------------------------------------------
// 신살(神殺) 하이라이트
// ---------------------------------------------------------------------------

export type ShinsalKey = 'cheonEulGwiin' | 'dohwa' | 'yeokma' | 'hwagae' | 'munChangGwiin' | 'yangin'

export interface ShinsalItem {
  key: ShinsalKey
  label: string
  hanja: string
  phrase: string
}

// ---------------------------------------------------------------------------
// 천간/지지 한 글자 풀이
// ---------------------------------------------------------------------------

export interface GlyphMeaning {
  hanja: string
  reading: string
  element: ElementName
  summary: string
}
