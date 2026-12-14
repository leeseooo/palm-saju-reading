import { useMemo } from 'react'
import type { SajuResult } from '../types'
import { buildPersonalityResult } from '../lib/personality'
import { ELEMENT_COLORS } from '../lib/saju/elementColors'
import AxisBar from './AxisBar'
import RelatableAgreeList from './RelatableAgreeList'
import RevealOnView from './RevealOnView'

interface PersonalityResultSectionProps {
  saju: SajuResult
}

/**
 * 리포트 맨 위, MBTI 결과지처럼 일주 기반 성향을 한 화면에 요약해 보여주는
 * 섹션. "와, 이거 진짜 나네" 하는 첫인상을 주는 게 목적이라 다른 섹션보다
 * 먼저 등장한다(`ReadingReport.tsx`에서 `TodayFortuneCard`보다 위에 둔다).
 */
function PersonalityResultSection({ saju }: PersonalityResultSectionProps) {
  const result = useMemo(() => buildPersonalityResult(saju), [saju])
  const { iljuType, axes, relatable } = result

  const stemHanja = iljuType.hanja[0]
  const branchHanja = iljuType.hanja[1]

  return (
    <section className="mx-auto max-w-6xl px-5 pt-10 md:px-8 lg:px-10">
      <RevealOnView className="rounded-2xl border border-ink/15 bg-paper/85 p-5 sm:p-8">
        <p className="text-xs tracking-[0.25em] text-gold-dark">四柱 性格</p>

        <div className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-2">
          <p className="font-serif text-6xl leading-none sm:text-7xl" aria-hidden="true">
            <span style={{ color: ELEMENT_COLORS[saju.pillars.day.stemElement] }}>{stemHanja}</span>
            <span style={{ color: ELEMENT_COLORS[saju.pillars.day.branchElement] }}>{branchHanja}</span>
          </p>
          <p className="pb-2 text-sm text-ink-soft">{iljuType.koreanReading}</p>
        </div>

        <h1 className="mt-5 font-serif text-3xl leading-snug text-ink sm:text-4xl">{iljuType.typeName}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-ink-soft">{iljuType.essence}</p>

        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gold-dark">
          {iljuType.keywords.map((keyword) => (
            <span key={keyword}>#{keyword}</span>
          ))}
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {axes.map((axis, index) => (
            <AxisBar key={axis.key} axis={axis} delayMs={index * 90} />
          ))}
        </div>

        <div className="mt-8">
          <p className="text-sm font-semibold tracking-[0.05em] text-ink">이럴 때 나 같다</p>
          <div className="mt-3">
            <RelatableAgreeList sentences={relatable} />
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-[0.15em] text-gold-dark">강점</p>
            <p className="mt-1 leading-7 text-ink-soft">{iljuType.strengthLine}</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.15em] text-gold-dark">약점</p>
            <p className="mt-1 leading-7 text-ink-soft">{iljuType.weaknessLine}</p>
          </div>
        </div>

        <div className="mt-6 border-t border-ink/10 pt-6">
          <p className="text-xs tracking-[0.15em] text-gold-dark">궁합</p>
          <p className="mt-1 leading-7 text-ink-soft">{iljuType.compatibility.goodText}</p>
          <p className="mt-1 leading-7 text-ink-soft">{iljuType.compatibility.clashText}</p>
        </div>
      </RevealOnView>
    </section>
  )
}

export default PersonalityResultSection
