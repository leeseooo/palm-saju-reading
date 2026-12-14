import { useEffect, useRef } from 'react'
import HandUpload from './components/HandUpload'
import HeroSection from './components/HeroSection'
import LineTraceStep from './components/LineTraceStep'
import PrivacyNotice from './components/PrivacyNotice'
import ReadingReport from './components/ReadingReport'
import SajuInputForm from './components/SajuInputForm'
import ShareSection from './components/ShareSection'
import StepIndicator from './components/StepIndicator'
import AdSlot from './components/AdSlot'
import { useAppFlow } from './hooks/useAppFlow'
import { useReportExport } from './hooks/useReportExport'
import { initAnalytics } from './lib/analytics'

function App() {
  const reportRef = useRef<HTMLDivElement | null>(null)
  const {
    step,
    sajuInput,
    sajuResult,
    sajuError,
    initialSajuFromUrl,
    imageUrl,
    handFeatures,
    analysis,
    submitSaju,
    confirmHand,
    continueWithoutHand,
    completeLines,
    skipLines,
    skipPhoto,
    goToUpload,
    reset,
  } = useAppFlow()
  const { downloadImage, downloadPdf, exportError, isExporting } = useReportExport(reportRef)
  const interpretationRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    initAnalytics()
  }, [])

  return (
    <main className="min-h-screen overflow-hidden bg-hanji text-ink">
      <HeroSection />
      <StepIndicator current={step} />
      <PrivacyNotice />
      <AdSlot className="mx-auto my-6 max-w-6xl" />

      {step === 'saju' ? (
        <div key="saju" className="step-enter">
          <SajuInputForm
            initialValue={initialSajuFromUrl ?? undefined}
            error={sajuError}
            onSubmit={submitSaju}
          />
        </div>
      ) : null}

      {step === 'upload' ? (
        <div key="upload" className="step-enter">
          <HandUpload
            onConfirm={confirmHand}
            onContinueWithoutHand={continueWithoutHand}
            onSkipPhoto={skipPhoto}
          />
        </div>
      ) : null}

      {step === 'lines' && imageUrl ? (
        <div key="lines" className="step-enter">
          <LineTraceStep imageUrl={imageUrl} onComplete={completeLines} onSkip={skipLines} />
        </div>
      ) : null}

      {step === 'report' && analysis && sajuResult && sajuInput ? (
        <div key="report" className="step-enter">
          <ReadingReport
            analysis={analysis}
            saju={sajuResult}
            exportError={exportError}
            hasHand={handFeatures !== null}
            interpretationRef={interpretationRef}
            isExporting={isExporting}
            onDownloadImage={downloadImage}
            onDownloadPdf={downloadPdf}
            onGoToUpload={goToUpload}
            reportRef={reportRef}
          />
          <ShareSection
            analysis={analysis}
            saju={sajuResult}
            sajuInput={sajuInput}
            onReset={reset}
          />
        </div>
      ) : null}
    </main>
  )
}

export default App
