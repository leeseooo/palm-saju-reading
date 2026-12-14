import type { ExportImageFormat, PalmAnalysis } from '../types'
import Card from './Card'
import ElementBalance from './ElementBalance'
import ReportActions from './ReportActions'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

interface TemperamentSectionProps {
  analysis: PalmAnalysis
  exportError: string
  isExporting: boolean
  onDownloadImage: (format: ExportImageFormat) => void
  onDownloadPdf: () => void
}

function TemperamentSection({
  analysis,
  exportError,
  isExporting,
  onDownloadImage,
  onDownloadPdf,
}: TemperamentSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <SectionHeader
          eyebrow="氣質"
          title="핵심 기질 요약"
          description="손금과 사주 기운을 엮어 돈, 연애, 일의 흐름으로 풀었습니다."
        />
        <ReportActions
          isExporting={isExporting}
          onDownloadImage={onDownloadImage}
          onDownloadPdf={onDownloadPdf}
        />
      </div>
      {exportError ? (
        <p
          className="mb-4 rounded-xl border border-gold/35 bg-paper/82 px-4 py-3 text-sm text-gold-dark"
          data-html2canvas-ignore="true"
          role="alert"
        >
          {exportError}
        </p>
      ) : null}
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
        {analysis.temperamentSummary.map((item, index) => (
          <RevealOnView key={item.title} delayMs={index * 90} className={index % 2 === 1 ? 'md:mt-6' : undefined}>
            <h3 className="font-serif text-2xl text-ink">{item.title}</h3>
            <p className="mt-3 leading-8 text-ink-soft">{item.body}</p>
          </RevealOnView>
        ))}
      </div>
      <Card className="mt-8">
        <ElementBalance elements={analysis.elements} />
      </Card>
    </section>
  )
}

export default TemperamentSection
