import { useRef } from 'react'
import AnalysisOverlay from './components/AnalysisOverlay'
import HandUpload from './components/HandUpload'
import HeroSection from './components/HeroSection'
import ReadingReport from './components/ReadingReport'
import { usePalmAnalysis } from './hooks/usePalmAnalysis'
import { useReportExport } from './hooks/useReportExport'

function App() {
  const reportRef = useRef<HTMLDivElement | null>(null)
  const {
    analysis,
    analysisProgress,
    hasStartedAnalysis,
    interpretationRef,
    isAnalyzing,
    loadingMessage,
    startAnalysis,
  } = usePalmAnalysis()
  const {
    downloadImage,
    downloadPdf,
    exportError,
    isExporting,
  } = useReportExport(reportRef)

  return (
    <main className="min-h-screen overflow-hidden bg-hanji text-ink">
      <HeroSection />

      <HandUpload
        isAnalyzing={isAnalyzing}
        loadingMessage={loadingMessage}
        progress={analysisProgress}
        overlayVariant={analysis.overlayVariant}
        showPalmMarks={hasStartedAnalysis}
        onImageSelected={startAnalysis}
      />

      {isAnalyzing ? (
        <AnalysisOverlay
          loadingMessage={loadingMessage}
          progress={analysisProgress}
        />
      ) : null}

      {hasStartedAnalysis ? (
        <ReadingReport
          analysis={analysis}
          exportError={exportError}
          interpretationRef={interpretationRef}
          isExporting={isExporting}
          onDownloadImage={downloadImage}
          onDownloadPdf={downloadPdf}
          reportRef={reportRef}
        />
      ) : null}
    </main>
  )
}

export default App
