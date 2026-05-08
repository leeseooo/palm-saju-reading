import type { ExportImageFormat, InterpretationRef, PalmAnalysis, ReportRef } from '../types'
import EnergyFlowSection from './EnergyFlowSection'
import FinalReadingSection from './FinalReadingSection'
import PalmInterpretationSection from './PalmInterpretationSection'
import TemperamentSection from './TemperamentSection'

interface ReadingReportProps {
  analysis: PalmAnalysis
  exportError: string
  interpretationRef: InterpretationRef
  isExporting: boolean
  onDownloadImage: (format: ExportImageFormat) => void
  onDownloadPdf: () => void
  reportRef: ReportRef
}

function ReadingReport({
  analysis,
  exportError,
  interpretationRef,
  isExporting,
  onDownloadImage,
  onDownloadPdf,
  reportRef,
}: ReadingReportProps) {
  return (
    <div ref={reportRef} data-export-report="true" className="bg-hanji">
      <TemperamentSection
        analysis={analysis}
        exportError={exportError}
        isExporting={isExporting}
        onDownloadImage={onDownloadImage}
        onDownloadPdf={onDownloadPdf}
      />
      <PalmInterpretationSection
        analysis={analysis}
        interpretationRef={interpretationRef}
      />
      <EnergyFlowSection energyPhases={analysis.energyPhases} />
      <FinalReadingSection
        finalReading={analysis.finalReading}
        finalSections={analysis.finalSections}
      />
    </div>
  )
}

export default ReadingReport
