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
