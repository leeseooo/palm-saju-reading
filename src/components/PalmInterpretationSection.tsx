import { Sparkles } from 'lucide-react'
import type { InterpretationRef, PalmAnalysis } from '../types'
import Card from './Card'
import PalmLineArt from './PalmLineArt'
import SectionHeader from './SectionHeader'

interface PalmInterpretationSectionProps {
  analysis: PalmAnalysis
  interpretationRef: InterpretationRef
}

function PalmInterpretationSection({
  analysis,
  interpretationRef,
}: PalmInterpretationSectionProps) {
  return (
    <section
      ref={interpretationRef}
      className="scroll-mt-8 mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[0.85fr_1.15fr] md:px-8 lg:px-10"
    >
      <div>
        <SectionHeader
          eyebrow="Palm Line Art"
          title="손금 라인 아트"
          description="핵심 네 선을 얇은 먹선과 금색 포인트로 절제해 표시했습니다."
        />
        <PalmLineArt />
      </div>
      <div className="grid content-start gap-4">
        {analysis.palmReadings.map((reading) => (
          <Card key={reading.line}>
            <div className="flex items-start gap-4">
              <div className="mt-1 rounded-full border border-gold/40 p-2 text-gold">
                <Sparkles size={18} strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gold-dark">{reading.line}</p>
                <h3 className="mt-1 font-serif text-2xl text-ink">{reading.title}</h3>
                <p className="mt-3 leading-7 text-ink-soft">{reading.summary}</p>
                <p className="mt-3 leading-7 text-ink-soft">{reading.saju}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {reading.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-gold/30 px-3 py-1 text-xs font-semibold text-gold-dark"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default PalmInterpretationSection
