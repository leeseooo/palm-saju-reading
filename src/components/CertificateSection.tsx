import { useMemo } from 'react'
import type { SajuResult } from '../types'
import { computeDaeun, computeShinsal } from '../lib/saju'
import { buildCertificateSummary, certificateDisplayName, formatBirth, formatIssuedAt } from '../lib/certificate'
import { getIljuType } from '../lib/personality'
import Card from './Card'
import RevealOnView from './RevealOnView'
import SealStamp from './SealStamp'
import SectionHeader from './SectionHeader'

interface CertificateSectionProps {
  saju: SajuResult
}

function CertificateSection({ saju }: CertificateSectionProps) {
  const displayName = certificateDisplayName(saju.input)
  const issuedAt = useMemo(() => new Date(), [])
  const daeun = useMemo(() => computeDaeun(saju, issuedAt), [saju, issuedAt])
  const shinsal = useMemo(() => computeShinsal(saju), [saju])
  const currentDecade = daeun.decades.find((decade) => decade.phase === 'current')
  const summary = buildCertificateSummary(saju, currentDecade?.ganzhi.hanja ?? null)
  const iljuType = useMemo(() => getIljuType(saju.pillars.day.hanja), [saju])

  const pillarRows: Array<{ label: string; hanja: string }> = [
    { label: '년주', hanja: saju.pillars.year.hanja },
    { label: '월주', hanja: saju.pillars.month.hanja },
    { label: '일주', hanja: saju.pillars.day.hanja },
    { label: '시주', hanja: saju.pillars.time?.hanja ?? '모름' },
  ]

  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-4 md:px-8 lg:px-10">
      <SectionHeader eyebrow="鑑定書" title="사주 감정서" description="오늘 자로 작성한 이 사주의 짧은 감정서입니다." />
      <Card className="relative overflow-hidden border-ink/15 bg-paper/90">
        <RevealOnView>
          <p className="text-center font-serif text-2xl tracking-[0.3em] text-ink">四柱鑑定書</p>
          <p className="mt-2 text-center text-sm text-ink-soft">{displayName}님의 사주</p>
          <p className="mt-3 text-center">
            <span className="font-serif text-lg text-ink">나는 {iljuType.typeName}</span>
            <span className="ml-2 text-xs text-gold-dark">{iljuType.keywords.join('  /  ')}</span>
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-[1fr_auto]">
            <div className="grid gap-4">
              <div>
                <p className="text-xs tracking-[0.15em] text-gold-dark">생년월일시</p>
                <p className="mt-1 leading-7 text-ink">{formatBirth(saju.input)}</p>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {pillarRows.map((row) => (
                  <div key={row.label} className="rounded-lg border border-ink/10 px-2 py-3 text-center">
                    <p className="text-[11px] text-ink-soft">{row.label}</p>
                    <p className="mt-1 font-serif text-xl text-ink">{row.hanja}</p>
                  </div>
                ))}
              </div>

              <p className="leading-7 text-ink-soft">
                일간은 {saju.dayMasterStemKorean}({saju.dayMasterStemHanja}), 오행으로는 {saju.dayMasterElement} 기운입니다.
              </p>

              {shinsal.length > 0 ? (
                <p className="leading-7 text-ink-soft">
                  확인되는 신살: {shinsal.map((item) => item.label).join(' ')}
                </p>
              ) : null}

              <p className="leading-7 text-ink-soft">
                현재 대운: {currentDecade ? `${currentDecade.ganzhi.hanja}(${currentDecade.ganzhi.korean}), ${currentDecade.startAge}세~${currentDecade.endAge}세` : '아직 대운 시작 전'}
              </p>

              <div>
                <p className="text-xs tracking-[0.15em] text-gold-dark">총평</p>
                <p className="mt-1 leading-7 text-ink">{summary}</p>
              </div>

              <p className="text-sm text-ink-soft">감정일 {formatIssuedAt(issuedAt)}</p>
            </div>

            <div className="flex items-end justify-center sm:justify-end">
              <SealStamp glyphs={['鑑', '定', '之', '印']} size={76} animated />
            </div>
          </div>
        </RevealOnView>
      </Card>
    </section>
  )
}

export default CertificateSection
