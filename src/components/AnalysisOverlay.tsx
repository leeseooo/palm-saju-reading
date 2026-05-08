interface AnalysisOverlayProps {
  loadingMessage: string
  progress: number
}

function AnalysisOverlay({ loadingMessage, progress }: AnalysisOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/62 px-5 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-gold/35 bg-black/88 p-7 text-center text-gold-dark">
        <div className="mx-auto mb-5 h-14 w-14 animate-spin rounded-full border border-gold-dark/20 border-t-gold" />
        <p className="font-serif text-2xl text-gold-dark">손금 사주 분석 중</p>
        <p className="mt-3 text-sm leading-6 text-gold-dark/72">{loadingMessage}</p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-gold-dark/14">
          <div
            className="h-full rounded-full bg-gold transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-xs font-semibold text-gold">{progress}%</p>
      </div>
    </div>
  )
}

export default AnalysisOverlay
