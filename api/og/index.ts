import { ImageResponse } from '@vercel/og'
import React from 'react'
import { computeSaju } from '../../src/lib/saju/computeSaju'
import { decodeSajuFromSearchParams } from '../../src/lib/share/resultUrl'

// Vercel Edge Function: generates a per-result Open Graph preview image from
// the same 사주 query params the share link carries (see
// src/lib/share/resultUrl.ts). No photo data ever reaches this endpoint —
// there is none in the URL to begin with.
//
// NOTE: this file could not be exercised against a real Vercel deployment
// from this environment (no `vercel dev` / account available here). It
// type-checks and the saju computation it calls is covered by
// src/lib/saju/computeSaju.test.ts, but the edge-runtime wiring itself
// (routing, @vercel/og's satori/resvg rendering) is unverified. Treat it as
// best-effort until someone runs `vercel dev` or deploys it for real.
export const config = { runtime: 'edge' }

const ELEMENT_LABELS: Record<string, string> = { 목: '성장', 화: '표현', 토: '중심', 금: '판단', 수: '직관' }
const STRENGTH_LABELS: Record<string, string> = { strong: '신강(身強)', weak: '신약(身弱)', balanced: '중화(中和)' }

export default function handler(request: Request) {
  const url = new URL(request.url)
  const sajuInput = decodeSajuFromSearchParams(url.search)

  if (!sajuInput) {
    return new ImageResponse(
      React.createElement(
        'div',
        {
          style: {
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#efe6d5',
            color: '#15120e',
            fontSize: 48,
          },
        },
        '손금 사주 리딩',
      ),
      { width: 1200, height: 630 },
    )
  }

  let title = '손금 사주 리딩'
  let subtitle = '사주 네 기둥을 직접 계산한 리딩입니다.'

  try {
    const saju = computeSaju(sajuInput)
    title = `일간 ${saju.dayMasterStemKorean}(${saju.dayMasterElement}), ${STRENGTH_LABELS[saju.strength]}`
    subtitle = `오행으로 보면 ${ELEMENT_LABELS[saju.dayMasterElement]}에 가까운 기운입니다.`
  } catch {
    // Keep the generic fallback copy above.
  }

  return new ImageResponse(
    React.createElement(
      'div',
      {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#efe6d5',
          color: '#15120e',
          padding: 64,
          fontFamily: 'serif',
        },
      },
      React.createElement(
        'div',
        { style: { fontSize: 28, letterSpacing: 4, color: '#b08a3c', fontWeight: 700 } },
        'PALM x SAJU READING',
      ),
      React.createElement('div', { style: { fontSize: 56, marginTop: 24, display: 'flex' } }, title),
      React.createElement(
        'div',
        { style: { fontSize: 32, marginTop: 16, color: '#5c5146', display: 'flex' } },
        subtitle,
      ),
      React.createElement(
        'div',
        {
          style: {
            marginTop: 'auto',
            fontSize: 28,
            color: '#80611f',
            display: 'flex',
          },
        },
        '나도 손금 사주 리딩 받기',
      ),
    ),
    { width: 1200, height: 630 },
  )
}
