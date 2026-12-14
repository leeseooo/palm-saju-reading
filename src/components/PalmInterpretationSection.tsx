import type { InterpretationRef, PalmAnalysis } from '../types'
import Card from './Card'
import PalmLineArt from './PalmLineArt'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

interface PalmInterpretationSectionProps {
  analysis: PalmAnalysis
  hasHand: boolean
  interpretationRef: InterpretationRef
  onGoToUpload: () => void
}

function PalmInterpretationSection({
  analysis,
  hasHand,
  interpretationRef,
  onGoToUpload,
}: PalmInterpretationSectionProps) {
  return (
    <section
      ref={interpretationRef}
      className="scroll-mt-8 mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[0.85fr_1.15fr] md:px-8 lg:px-10"
    >
      <div>
        <SectionHeader eyebrow="掌紋" title="손금 라인 아트" description="네 선을 얇은 먹선과 금색 포인트로만 표시했습니다." />
        <PalmLineArt />
      </div>
      <div className="grid content-start gap-5">
        {analysis.palmReadings.length === 0 ? (
          <Card>
            {hasHand ? (
              <p className="leading-7 text-ink-soft">
                이번에는 손금을 직접 그리지 않아 손금 해석은 생략했습니다. 사주와 손 모양만으로 리포트를 구성했습니다.
              </p>
            ) : (
              <>
                <p className="leading-7 text-ink-soft">손금 풀이는 사진을 올리면 볼 수 있습니다.</p>
                <button
                  type="button"
                  onClick={onGoToUpload}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]"
                >
                  손 사진 올리러 가기
                </button>
              </>
            )}
          </Card>
        ) : null}
        {analysis.palmReadings.map((reading, index) => (
          <RevealOnView key={reading.line} delayMs={index * 90}>
            <article className={index > 0 ? 'border-t border-ink/10 pt-5' : ''}>
              <p className="text-sm font-semibold text-gold-dark">{reading.line}</p>
              <h3 className="mt-1 font-serif text-2xl text-ink">{reading.title}</h3>
              <p className="mt-3 leading-7 text-ink-soft">{reading.summary}</p>
              <p className="mt-3 leading-7 text-ink-soft">{reading.saju}</p>
              <p className="mt-4 text-xs text-gold-dark">{reading.keywords.join('  /  ')}</p>
            </article>
          </RevealOnView>
        ))}
      </div>
    </section>
  )
}

export default PalmInterpretationSection
