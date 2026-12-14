import { forwardRef } from 'react'
import type { HandFeatures, PalmAnalysis, SajuResult } from '../types'
import { HAND_TYPE_LABELS } from '../lib/hand/handFeatures'

// Inline hex colors on purpose: html2canvas can't render Tailwind v4's
// oklch-based color functions, and this card is captured off-screen, so we
// skip the class-name sanitation that ReadingReport's export path needs.
const PALETTE = {
  hanji: '#efe6d5',
  ink: '#15120e',
  inkSoft: '#5c5146',
  ivory: '#f6f0e3',
  paper: '#fbf6ea',
  gold: '#b08a3c',
  goldDark: '#80611f',
  black: '#0b0907',
}

interface ResultShareCardProps {
  analysis: PalmAnalysis
  saju: SajuResult
  hand: HandFeatures
}

// 1080x1350 (4:5) — a standard shareable portrait card size.
const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350

const ResultShareCard = forwardRef<HTMLDivElement, ResultShareCardProps>(({ analysis, saju, hand }, ref) => {
  const summary = analysis.finalSections[0]?.body ?? analysis.finalReading
  const keywords = analysis.palmReadings.flatMap((reading) => reading.keywords).slice(0, 6)

  return (
    <div
      ref={ref}
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        background: PALETTE.hanji,
        color: PALETTE.ink,
        fontFamily: "'Songti SC', 'Noto Serif KR', serif",
        padding: 72,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div>
        <p style={{ fontSize: 26, letterSpacing: 10, color: PALETTE.gold, fontWeight: 700, margin: 0 }}>
          手相四柱
        </p>
        <h1 style={{ fontSize: 64, lineHeight: 1.2, margin: '28px 0 0' }}>손금 사주 리딩</h1>
        <p style={{ fontSize: 32, color: PALETTE.inkSoft, marginTop: 18 }}>
          일간 {saju.dayMasterStemKorean}({saju.dayMasterElement}) / {HAND_TYPE_LABELS[hand.handType].slice(0, 12)}
        </p>
      </div>

      <div
        style={{
          background: 'rgba(251, 246, 234, 0.82)',
          borderLeft: '6px solid rgba(176, 138, 60, 0.6)',
          borderRadius: 4,
          padding: 48,
        }}
      >
        <p style={{ fontSize: 24, color: PALETTE.goldDark, fontWeight: 700, margin: 0 }}>한 줄 요약</p>
        <p style={{ fontSize: 30, lineHeight: 1.6, marginTop: 20 }}>{summary}</p>
      </div>

      <p style={{ fontSize: 26, color: PALETTE.goldDark, margin: 0 }}>{keywords.join('   /   ')}</p>

      <div
        style={{
          background: PALETTE.black,
          color: PALETTE.ivory,
          borderRadius: 4,
          padding: '28px 36px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 28 }}>나도 손금 사주 리딩 받기</span>
        <span style={{ fontSize: 28, color: PALETTE.gold }}>↗</span>
      </div>
    </div>
  )
})

ResultShareCard.displayName = 'ResultShareCard'

export default ResultShareCard
