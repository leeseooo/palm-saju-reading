import type { TextSection } from '../types'
import Card from './Card'
import RevealOnView from './RevealOnView'
import SealStamp from './SealStamp'

interface FinalReadingSectionProps {
  finalReading: string
  finalSections: TextSection[]
}

function FinalReadingSection({ finalReading, finalSections }: FinalReadingSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-12 md:px-8 lg:px-10">
      <Card className="border-gold/30 bg-black text-gold-dark">
        <RevealOnView className="flex items-start gap-4">
          <SealStamp size={40} glyph="定" animated />
          <div>
            <h2 className="font-serif text-3xl text-gold-dark">사주 종합 리딩</h2>
            <p className="mt-5 max-w-4xl font-serif text-xl leading-9 text-gold-dark/88">{finalReading}</p>
          </div>
        </RevealOnView>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {finalSections.map((section, index) => (
            <RevealOnView key={section.title} delayMs={120 + index * 90} className="border-t border-gold/20 pt-5">
              <p className="text-sm font-semibold text-gold">{section.title}</p>
              <p className="mt-3 leading-8 text-gold-dark/82">{section.body}</p>
            </RevealOnView>
          ))}
        </div>
      </Card>
    </section>
  )
}

export default FinalReadingSection
