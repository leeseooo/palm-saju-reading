import { useEffect, useRef, useState } from 'react'
import {
  createPalmAnalysis,
  initialAnalysis,
  loadingMessages,
} from '../data/readingData'
import type { PalmAnalysis } from '../types'

type AnalysisState = 'idle' | 'analyzing' | 'complete'
type AnalysisStep =
  | { delay: number; progress: number; message: string; done?: false }
  | { delay: number; done: true; progress?: never; message?: never }

const analysisSteps: AnalysisStep[] = [
  { delay: 700, progress: 38, message: loadingMessages[1] },
  { delay: 1450, progress: 72, message: loadingMessages[2] },
  { delay: 2300, progress: 100, message: '종합 리딩을 정리하고 있습니다.' },
  { delay: 2850, done: true },
]

export function usePalmAnalysis() {
  const [analysisState, setAnalysisState] = useState<AnalysisState>('idle')
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0])
  const [analysis, setAnalysis] = useState<PalmAnalysis>(initialAnalysis)
  const interpretationRef = useRef<HTMLElement | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearAnalysisTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current = []
  }

  useEffect(() => clearAnalysisTimers, [])

  const startAnalysis = (file: File) => {
    clearAnalysisTimers()
    setAnalysisState('analyzing')
    setAnalysisProgress(12)
    setLoadingMessage(loadingMessages[0])

    timersRef.current = analysisSteps.map((step) =>
      setTimeout(() => {
        if (step.done) {
          setAnalysis(createPalmAnalysis(file))
          setAnalysisState('complete')
          return
        }

        setAnalysisProgress(step.progress)
        setLoadingMessage(step.message)
      }, step.delay),
    )
  }

  return {
    analysis,
    analysisProgress,
    analysisState,
    hasStartedAnalysis: analysisState !== 'idle',
    interpretationRef,
    isAnalyzing: analysisState === 'analyzing',
    loadingMessage,
    startAnalysis,
  }
}
