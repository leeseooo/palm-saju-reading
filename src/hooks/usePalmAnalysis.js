import { useEffect, useRef, useState } from 'react'
import {
  createPalmAnalysis,
  initialAnalysis,
  loadingMessages,
} from '../data/readingData'

const analysisSteps = [
  { delay: 700, progress: 38, message: loadingMessages[1] },
  { delay: 1450, progress: 72, message: loadingMessages[2] },
  { delay: 2300, progress: 100, message: '종합 리딩을 정리하고 있습니다.' },
  { delay: 2850, done: true },
]

export function usePalmAnalysis() {
  const [analysisState, setAnalysisState] = useState('idle')
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0])
  const [analysis, setAnalysis] = useState(initialAnalysis)
  const interpretationRef = useRef(null)
  const timersRef = useRef([])

  const clearAnalysisTimers = () => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    timersRef.current = []
  }

  useEffect(() => clearAnalysisTimers, [])

  const startAnalysis = (file) => {
    clearAnalysisTimers()
    setAnalysisState('analyzing')
    setAnalysisProgress(12)
    setLoadingMessage(loadingMessages[0])

    timersRef.current = analysisSteps.map((step) =>
      setTimeout(() => {
        if (step.done) {
          setAnalysis(createPalmAnalysis(file))
          setAnalysisState('complete')
          window.setTimeout(() => {
            interpretationRef.current?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }, 120)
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
