import { Compass } from 'lucide-react'
import type { EnergyPhase } from '../types'
import Card from './Card'
import SectionHeader from './SectionHeader'

interface EnergyFlowSectionProps {
  energyPhases: EnergyPhase[]
}

function EnergyFlowSection({ energyPhases }: EnergyFlowSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="Flow Reading"
        title="사주적 해석 확장"
        description="청년기, 중년기, 노년기의 흐름을 세속적 관심사 중심으로 읽습니다."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {energyPhases.map((item) => (
          <Card key={item.phase}>
            <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-dark">
              <Compass size={17} strokeWidth={1.5} />
              {item.phase}
            </p>
            <p className="leading-8 text-ink-soft">{item.text}</p>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default EnergyFlowSection
