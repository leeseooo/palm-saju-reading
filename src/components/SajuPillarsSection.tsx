import type { GanZhiDisplay, SajuResult } from '../types'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

const STRENGTH_LABEL: Record<SajuResult['strength'], string> = {
  strong: '신강(身強)',
  weak: '신약(身弱)',
  balanced: '중화(中和)',
}

function PillarTile({
  label,
  pillar,
  emphasize,
  delayMs,
}: {
  label: string
  pillar: GanZhiDisplay | null
  emphasize?: boolean
  delayMs: number
}) {
  return (
    <RevealOnView
      delayMs={delayMs}
      className={`border-t-2 px-2 py-5 text-center ${emphasize ? 'border-seal' : 'border-ink/15'}`}
    >
      <p className={`text-xs tracking-[0.2em] ${emphasize ? 'text-seal' : 'text-ink-soft'}`}>{label}</p>
      {pillar ? (
        <>
          <p className="mt-3 font-serif text-4xl text-ink sm:text-5xl">{pillar.hanja}</p>
          <p className="mt-2 text-sm text-ink-soft">{pillar.korean}</p>
          <p className="mt-2 text-xs text-gold-dark">
            {pillar.stemElement} / {pillar.branchElement}
          </p>
        </>
      ) : (
        <p className="mt-6 text-sm text-ink-soft">모름</p>
      )}
    </RevealOnView>
  )
}

interface SajuPillarsSectionProps {
  saju: SajuResult
}

function SajuPillarsSection({ saju }: SajuPillarsSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="四柱"
        title="사주 네 기둥"
        description={`일간은 ${saju.dayMasterStemKorean}(${saju.dayMasterStemHanja}), 오행으로는 ${saju.dayMasterElement} 기운입니다. 전체 구조는 ${STRENGTH_LABEL[saju.strength]}으로 읽힙니다.`}
      />
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-0">
        <PillarTile label="년주" pillar={saju.pillars.year} delayMs={0} />
        <PillarTile label="월주" pillar={saju.pillars.month} delayMs={110} />
        <PillarTile label="일주" pillar={saju.pillars.day} emphasize delayMs={220} />
        <PillarTile label="시주" pillar={saju.pillars.time} delayMs={330} />
      </div>
    </section>
  )
}

export default SajuPillarsSection
