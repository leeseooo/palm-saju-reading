import type { ExportImageFormat, InterpretationRef, PalmAnalysis, ReportRef, SajuResult } from '../types'
import CertificateSection from './CertificateSection'
import DaeunTimeline from './DaeunTimeline'
import EnergyFlowSection from './EnergyFlowSection'
import FinalReadingSection from './FinalReadingSection'
import PalmInterpretationSection from './PalmInterpretationSection'
import PersonalityResultSection from './PersonalityResultSection'
import SajuPillarsSection from './SajuPillarsSection'
import ShinsalHighlights from './ShinsalHighlights'
import TemperamentSection from './TemperamentSection'
import TodayFortuneCard from './TodayFortuneCard'

interface ReadingReportProps {
  analysis: PalmAnalysis
  saju: SajuResult
  exportError: string
  interpretationRef: InterpretationRef
  isExporting: boolean
  onDownloadImage: (format: ExportImageFormat) => void
  onDownloadPdf: () => void
  reportRef: ReportRef
}

function ReadingReport({
  analysis,
  saju,
  exportError,
  interpretationRef,
  isExporting,
  onDownloadImage,
  onDownloadPdf,
  reportRef,
}: ReadingReportProps) {
  return (
    <div ref={reportRef} data-export-report="true" className="bg-hanji">
      <PersonalityResultSection saju={saju} />
      <TodayFortuneCard saju={saju} />
      <TemperamentSection
        analysis={analysis}
        exportError={exportError}
        isExporting={isExporting}
        onDownloadImage={onDownloadImage}
        onDownloadPdf={onDownloadPdf}
      />
      <SajuPillarsSection saju={saju} />
      <DaeunTimeline saju={saju} />
      <ShinsalHighlights saju={saju} />
      <PalmInterpretationSection
        analysis={analysis}
        interpretationRef={interpretationRef}
      />
      <EnergyFlowSection energyPhases={analysis.energyPhases} />
      <FinalReadingSection
        finalReading={analysis.finalReading}
        finalSections={analysis.finalSections}
      />
      <CertificateSection saju={saju} />
    </div>
  )
}

export default ReadingReport
