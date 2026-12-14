import { useMemo } from 'react'
import type { SajuResult } from '../types'
import { computeDaeun } from '../lib/saju'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

interface DaeunTimelineProps {
  saju: SajuResult
}

function DaeunTimeline({ saju }: DaeunTimelineProps) {
  const daeun = useMemo(() => computeDaeun(saju), [saju])

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="大運"
        title="대운 타임라인"
        description={`${daeun.startAge}세부터 10년 단위로 큰 흐름이 바뀝니다. 이 사주는 ${
          daeun.forward ? '순행(順行)' : '역행(逆行)'
        }합니다. 좌우로 넘기면서 지금이 어느 구간인지 확인해보세요.`}
      />
      <div
        className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 md:mx-0 md:px-0"
        role="list"
      >
        {daeun.decades.map((decade, index) => (
          <RevealOnView
            key={decade.index}
            delayMs={index * 60}
            role="listitem"
            className={`w-[72%] shrink-0 snap-start rounded-xl border px-4 py-5 sm:w-[46%] md:w-[30%] lg:w-[22%] ${
              decade.phase === 'current' ? 'border-seal bg-paper/90' : 'border-ink/12 bg-paper/60'
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <p className={`text-xs tracking-[0.1em] ${decade.phase === 'current' ? 'text-seal' : 'text-ink-soft'}`}>
                {decade.startAge}세~{decade.endAge}세
              </p>
              {decade.phase === 'current' ? (
                <span className="text-xs font-semibold text-seal">지금</span>
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-ink-soft/80">
              {decade.startYear}년~{decade.endYear}년
            </p>
            <p className="mt-3 font-serif text-3xl text-ink">{decade.ganzhi.hanja}</p>
            <p className="mt-1 text-xs text-ink-soft">{decade.ganzhi.korean}</p>
            <p className="mt-2 text-[11px] text-gold-dark">
              {decade.stemTenGod} / {decade.branchTenGod}
            </p>
            <p className="mt-3 text-sm leading-6 text-ink-soft">{decade.reading}</p>
          </RevealOnView>
        ))}
      </div>
    </section>
  )
}

export default DaeunTimeline
