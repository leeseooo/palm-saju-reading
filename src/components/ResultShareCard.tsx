import { forwardRef, useMemo } from 'react'
import type { SajuResult } from '../types'
import { computeDaeun, computeShinsal } from '../lib/saju'
import { ELEMENT_COLORS } from '../lib/saju/elementColors'
import { buildCertificateSummary, certificateDisplayName, formatBirth, formatIssuedAt } from '../lib/certificate'
import { getIljuType } from '../lib/personality'

// 인라인 hex 전용: html2canvas가 Tailwind v4의 oklch 기반 색을 못 읽는
// 문제가 있고, 이 카드는 리포트 전체에 적용되는 sanitize 과정
// (reportExport.ts) 없이 바로 캡처되기 때문에 Tailwind 클래스 자체를
// 아예 쓰지 않는다. SealStamp 컴포넌트도 같은 이유로 쓰지 않고, 인장
// 모양만 똑같이 인라인 스타일로 다시 그린다.
const PALETTE = {
  hanji: '#efe6d5',
  ink: '#15120e',
  inkSoft: '#5c5146',
  ivory: '#f6f0e3',
  paper: '#fbf6ea',
  gold: '#b08a3c',
  goldDark: '#80611f',
  black: '#0b0907',
  seal: '#ab2b1f',
}

interface ResultShareCardProps {
  saju: SajuResult
}

// 1080x1350 (4:5) — a standard shareable portrait card size.
const CARD_WIDTH = 1080
const CARD_HEIGHT = 1350

function MiniSeal() {
  const characters = ['鑑', '定', '之', '印']
  return (
    <div
      style={{
        position: 'relative',
        width: 96,
        height: 96,
        background: PALETTE.seal,
        color: PALETTE.paper,
        borderRadius: 4,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 4,
          border: `2px solid ${PALETTE.paper}b3`,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          width: 70,
          height: 70,
          fontSize: 24,
        }}
      >
        {characters.map((character, index) => (
          <span key={`${character}-${index}`} style={{ display: 'grid', placeItems: 'center' }}>
            {character}
          </span>
        ))}
      </div>
    </div>
  )
}

const ResultShareCard = forwardRef<HTMLDivElement, ResultShareCardProps>(({ saju }, ref) => {
  const issuedAt = useMemo(() => new Date(), [])
  const daeun = useMemo(() => computeDaeun(saju, issuedAt), [saju, issuedAt])
  const shinsal = useMemo(() => computeShinsal(saju), [saju])
  const currentDecade = daeun.decades.find((decade) => decade.phase === 'current')
  const summary = buildCertificateSummary(saju, currentDecade?.ganzhi.hanja ?? null)
  const displayName = certificateDisplayName(saju.input)
  const iljuType = useMemo(() => getIljuType(saju.pillars.day.hanja), [saju])

  const pillarRows: Array<{ label: string; hanja: string; stemElement: SajuResult['dayMasterElement']; branchElement: SajuResult['dayMasterElement'] }> = [
    { label: '년주', hanja: saju.pillars.year.hanja, stemElement: saju.pillars.year.stemElement, branchElement: saju.pillars.year.branchElement },
    { label: '월주', hanja: saju.pillars.month.hanja, stemElement: saju.pillars.month.stemElement, branchElement: saju.pillars.month.branchElement },
    { label: '일주', hanja: saju.pillars.day.hanja, stemElement: saju.pillars.day.stemElement, branchElement: saju.pillars.day.branchElement },
    saju.pillars.time
      ? { label: '시주', hanja: saju.pillars.time.hanja, stemElement: saju.pillars.time.stemElement, branchElement: saju.pillars.time.branchElement }
      : { label: '시주', hanja: '모름', stemElement: saju.dayMasterElement, branchElement: saju.dayMasterElement },
  ]

  return (
    <div
      ref={ref}
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        background: PALETTE.hanji,
        color: PALETTE.ink,
        fontFamily: "'Gowun Batang', 'Noto Serif KR', 'Songti SC', serif",
        padding: 64,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: 22, letterSpacing: 8, color: PALETTE.gold, fontWeight: 700, margin: 0 }}>
              鑑定書
            </p>
            <h1 style={{ fontSize: 56, lineHeight: 1.25, margin: '18px 0 0' }}>四柱鑑定書</h1>
            <p style={{ fontSize: 26, color: PALETTE.inkSoft, marginTop: 14 }}>{displayName}님의 사주</p>
          </div>
          <MiniSeal />
        </div>

        <p style={{ fontSize: 30, fontWeight: 700, marginTop: 20 }}>
          나는 <span style={{ color: PALETTE.seal }}>{iljuType.typeName}</span>
        </p>
        <p style={{ fontSize: 20, color: PALETTE.goldDark, marginTop: 8 }}>
          {iljuType.keywords.map((keyword) => `#${keyword}`).join('  ')}
        </p>

        <p style={{ fontSize: 22, color: PALETTE.inkSoft, marginTop: 24 }}>{formatBirth(saju.input)}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 28 }}>
          {pillarRows.map((row) => (
            <div
              key={row.label}
              style={{
                border: `1px solid ${PALETTE.ink}22`,
                borderRadius: 6,
                padding: '14px 8px',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: 16, color: PALETTE.inkSoft, margin: 0 }}>{row.label}</p>
              {row.hanja === '모름' ? (
                <p style={{ fontSize: 22, color: PALETTE.inkSoft, margin: '10px 0 0' }}>모름</p>
              ) : (
                <p style={{ fontSize: 34, margin: '8px 0 0' }}>
                  <span style={{ color: ELEMENT_COLORS[row.stemElement] }}>{row.hanja[0]}</span>
                  <span style={{ color: ELEMENT_COLORS[row.branchElement] }}>{row.hanja[1]}</span>
                </p>
              )}
            </div>
          ))}
        </div>

        <p style={{ fontSize: 24, color: PALETTE.inkSoft, marginTop: 26, lineHeight: 1.6 }}>
          일간은 {saju.dayMasterStemKorean}({saju.dayMasterStemHanja}), 오행으로는 {saju.dayMasterElement} 기운입니다.
          {currentDecade ? ` 지금 대운은 ${currentDecade.ganzhi.hanja}(${currentDecade.ganzhi.korean})입니다.` : ''}
        </p>

        {shinsal.length > 0 ? (
          <p style={{ fontSize: 22, color: PALETTE.goldDark, marginTop: 10 }}>
            확인되는 신살: {shinsal.map((item) => item.label).join(' ')}
          </p>
        ) : null}
      </div>

      <div
        style={{
          background: 'rgba(251, 246, 234, 0.82)',
          borderLeft: `6px solid ${PALETTE.gold}99`,
          borderRadius: 4,
          padding: 36,
        }}
      >
        <p style={{ fontSize: 20, color: PALETTE.goldDark, fontWeight: 700, margin: 0 }}>총평</p>
        <p style={{ fontSize: 26, lineHeight: 1.6, marginTop: 14 }}>{summary}</p>
        <p style={{ fontSize: 18, color: PALETTE.inkSoft, marginTop: 16 }}>감정일 {formatIssuedAt(issuedAt)}</p>
      </div>

      <div
        style={{
          background: PALETTE.black,
          color: PALETTE.ivory,
          borderRadius: 4,
          padding: '24px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 26 }}>나도 사주 감정받기</span>
        <span style={{ fontSize: 26, color: PALETTE.gold }}>↗</span>
      </div>
    </div>
  )
})

ResultShareCard.displayName = 'ResultShareCard'

export default ResultShareCard
