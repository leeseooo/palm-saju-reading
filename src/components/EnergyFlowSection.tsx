import type { EnergyPhase } from '../types'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

interface EnergyFlowSectionProps {
  energyPhases: EnergyPhase[]
}

function EnergyFlowSection({ energyPhases }: EnergyFlowSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader eyebrow="流年" title="시기별로 보는 흐름" description="청년기, 중년기, 노년기의 흐름을 짚습니다." />
      <div className="relative grid gap-8 border-l border-ink/15 pl-6 md:grid-cols-3 md:gap-6 md:border-l-0 md:pl-0">
        {energyPhases.map((item, index) => (
          <RevealOnView key={item.phase} delayMs={index * 120} className={index === 1 ? 'md:mt-8' : undefined}>
            <p className="font-serif text-xl text-ink">{item.phase}</p>
            <p className="mt-3 leading-8 text-ink-soft">{item.text}</p>
          </RevealOnView>
        ))}
      </div>
    </section>
  )
}

export default EnergyFlowSection
