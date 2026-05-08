import EnergyFlowSection from './EnergyFlowSection'
import FinalReadingSection from './FinalReadingSection'
import PalmInterpretationSection from './PalmInterpretationSection'
import TemperamentSection from './TemperamentSection'

function ReadingReport({
  analysis,
  exportError,
  interpretationRef,
  isExporting,
  onDownloadImage,
  onDownloadPdf,
  reportRef,
}) {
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
