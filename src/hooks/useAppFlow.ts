import { useEffect, useMemo, useRef, useState } from 'react'
import { computeSaju } from '../lib/saju'
import { computePalmLineFeatures } from '../lib/palmLines/lineFeatures'
import { generateResult } from '../lib/resultGenerator'
import { decodeSajuFromSearchParams } from '../lib/share/resultUrl'
import { trackEvent } from '../lib/analytics'
import type {
  HandFeatures,
  PalmAnalysis,
  PalmLineFeatureSet,
  PalmLinePrediction,
  SajuInput,
  SajuResult,
} from '../types'

export type AppStep = 'saju' | 'upload' | 'lines' | 'report'

const EMPTY_LINE_FEATURES = computePalmLineFeatures({})

export function useAppFlow() {
  const [step, setStep] = useState<AppStep>('saju')
  const [sajuInput, setSajuInput] = useState<SajuInput | null>(null)
  const [sajuResult, setSajuResult] = useState<SajuResult | null>(null)
  const [sajuError, setSajuError] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [handFeatures, setHandFeatures] = useState<HandFeatures | null>(null)
  const [lineFeatures, setLineFeatures] = useState<PalmLineFeatureSet>(EMPTY_LINE_FEATURES)
  const [analysis, setAnalysis] = useState<PalmAnalysis | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  const initialSajuFromUrl = useMemo(() => {
    if (typeof window === 'undefined') return null
    return decodeSajuFromSearchParams(window.location.search)
  }, [])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const submitSaju = (input: SajuInput) => {
    try {
      const result = computeSaju(input)
      setSajuInput(input)
      setSajuResult(result)
      setSajuError('')
      setStep('upload')
      trackEvent('saju_submitted', { calendarType: input.calendarType, strength: result.strength })
    } catch (error) {
      setSajuError(
        error instanceof Error
          ? `입력한 날짜를 계산할 수 없습니다: ${error.message}`
          : '입력한 날짜를 계산할 수 없습니다. 날짜를 다시 확인해주세요.',
      )
    }
  }

  const confirmHand = (file: File, features: HandFeatures) => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url

    setImageFile(file)
    setImageUrl(url)
    setHandFeatures(features)
    setStep('lines')
  }

  /**
   * MediaPipe found no hand (or erred, or the user chose not to retry).
   * The uploaded photo is still useful for line tracing, so we keep moving
   * forward instead of dead-ending on "손을 찾지 못했어요".
   */
  const continueWithoutHand = (file: File) => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url

    setImageFile(file)
    setImageUrl(url)
    setHandFeatures(null)
    setStep('lines')
    trackEvent('hand_skip')
  }

  // `hand` is passed explicitly (not read from the `handFeatures` state)
  // so callers that just changed it in the same tick (skipPhoto) don't read
  // a stale value — React state updates aren't applied synchronously.
  const buildReport = (features: PalmLineFeatureSet, hand: HandFeatures | null) => {
    if (!sajuResult) return

    const result = generateResult({ saju: sajuResult, hand, lines: features })
    setLineFeatures(features)
    setAnalysis(result)
    setStep('report')
    trackEvent('result_view')
  }

  const completeLines = (prediction: PalmLinePrediction) => {
    const features = computePalmLineFeatures(prediction.lines)
    trackEvent('lines_traced', { count: features.linesTracedCount })
    buildReport(features, handFeatures)
  }

  const skipLines = () => {
    trackEvent('lines_skipped')
    buildReport(EMPTY_LINE_FEATURES, handFeatures)
  }

  /** Skips the photo step entirely: straight from upload to the report, saju-only. */
  const skipPhoto = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setImageFile(null)
    setImageUrl(null)
    setHandFeatures(null)
    trackEvent('photo_skip')
    buildReport(EMPTY_LINE_FEATURES, null)
  }

  /** Lets the report's "손금 풀이는 사진을 올리면 볼 수 있어요" prompt send the user back. */
  const goToUpload = () => {
    setStep('upload')
  }

  const reset = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setStep('saju')
    setSajuResult(null)
    setSajuError('')
    setImageFile(null)
    setImageUrl(null)
    setHandFeatures(null)
    setLineFeatures(EMPTY_LINE_FEATURES)
    setAnalysis(null)
  }

  return {
    step,
    sajuInput,
    sajuResult,
    sajuError,
    initialSajuFromUrl,
    imageFile,
    imageUrl,
    handFeatures,
    lineFeatures,
    analysis,
    submitSaju,
    confirmHand,
    continueWithoutHand,
    completeLines,
    skipLines,
    skipPhoto,
    goToUpload,
    reset,
  }
}
