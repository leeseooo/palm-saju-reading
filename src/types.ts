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
  hand: HandFeatures
  lines: PalmLineFeatureSet
}
