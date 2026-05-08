import type { TextSection } from '../types'
import Card from './Card'

interface FinalReadingSectionProps {
  finalReading: string
  finalSections: TextSection[]
}

function FinalReadingSection({ finalReading, finalSections }: FinalReadingSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-12 md:px-8 lg:px-10">
      <Card className="border-gold/30 bg-black text-gold-dark">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Final Reading
        </p>
        <h2 className="mt-4 font-serif text-3xl text-gold-dark">도파민 도사 종합 리딩</h2>
        <p className="mt-5 max-w-4xl font-serif text-xl leading-9 text-gold-dark/88">
          {finalReading}
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {finalSections.map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-gold/25 bg-gold-dark/8 p-5"
            >
              <p className="text-sm font-semibold text-gold">[{section.title}]</p>
              <p className="mt-3 leading-8 text-gold-dark/82">{section.body}</p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  )
}

export default FinalReadingSection
