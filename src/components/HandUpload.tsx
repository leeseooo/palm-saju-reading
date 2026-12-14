import { Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { detectHandFromImage, NoHandDetectedError } from '../lib/hand/handLandmarker'
import { HAND_TYPE_LABELS } from '../lib/hand/handFeatures'
import { trackEvent } from '../lib/analytics'
import type { HandFeatures, Landmark } from '../types'
import HandLandmarkOverlay from './HandLandmarkOverlay'
import PalmLineArt from './PalmLineArt'
import PhotoGuideTips from './PhotoGuideTips'
import SectionHeader from './SectionHeader'

type DetectionStatus = 'idle' | 'loading-model' | 'detecting' | 'detected' | 'not-found' | 'error'

function loadImageFromUrl(objectUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'))
    image.src = objectUrl
  })
}

interface HandUploadProps {
  onConfirm: (file: File, features: HandFeatures) => void
  /** No hand found (or detection errored) — keep going with the photo, skip hand-shape reading. */
  onContinueWithoutHand: (file: File) => void
  /** Skip the photo entirely — straight to a saju-only report. */
  onSkipPhoto: () => void
}

function HandUpload({ onConfirm, onContinueWithoutHand, onSkipPhoto }: HandUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<DetectionStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [features, setFeatures] = useState<HandFeatures | null>(null)
  const [landmarks, setLandmarks] = useState<Landmark[] | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const runDetection = async (objectUrl: string) => {
    setStatus('loading-model')
    setErrorMessage('')
    setFeatures(null)
    setLandmarks(null)

    try {
      const image = await loadImageFromUrl(objectUrl)
      setStatus('detecting')

      const result = await detectHandFromImage(image)
      setFeatures(result.features)
      setLandmarks(result.landmarks)
      setStatus('detected')
      trackEvent('hand_detected', { handType: result.features.handType })
    } catch (error) {
      if (error instanceof NoHandDetectedError) {
        setStatus('not-found')
        trackEvent('hand_not_found')
        return
      }
      console.error(error)
      setStatus('error')
      setErrorMessage(
        error instanceof Error ? error.message : '손 인식 중 문제가 발생했습니다. 다시 시도해주세요.',
      )
    }
  }

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    objectUrlRef.current = objectUrl
    setPreviewUrl(objectUrl)
    setFile(selectedFile)
    trackEvent('upload')
    await runDetection(objectUrl)
  }

  const handleRetryClick = () => {
    fileInputRef.current?.click()
  }

  const handleContinueWithoutHand = () => {
    if (!file) return
    onContinueWithoutHand(file)
  }

  const isBusy = status === 'loading-model' || status === 'detecting'

  return (
    <section className="mx-auto grid max-w-6xl items-start gap-8 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:px-8 lg:px-10">
      <div className="order-2 md:order-1">
        <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-ivory p-4">
          {previewUrl ? (
            <div className="relative">
              <img src={previewUrl} alt="업로드된 손 이미지" className="w-full rounded-xl" />
              {status === 'detected' && landmarks ? (
                <HandLandmarkOverlay landmarks={landmarks} animateIn />
              ) : null}
              {isBusy ? (
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 rounded-b-xl bg-black/55 px-4 py-3 text-ivory backdrop-blur-[1px]">
                  <span className="pulse-ink h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  <p className="text-sm">
                    {status === 'loading-model' ? '손 관절 인식 모델을 불러오는 중입니다.' : '21개 관절 점을 짚는 중입니다.'}
                  </p>
                </div>
              ) : null}
            </div>
          ) : (
            <PalmLineArt compact />
          )}
        </div>
      </div>
      <div className="order-1 md:order-2">
        <SectionHeader
          eyebrow="手形"
          title="자연광에서 손바닥이 잘 보이는 사진을 올려주세요"
          description="관절 21곳을 찾아 손 모양을 가늠합니다. 분석은 전부 이 화면 안에서 끝나고, 사진은 서버로 보내지 않습니다."
        />

        {!previewUrl ? <PhotoGuideTips className="mb-5 max-w-md" /> : null}

        <label className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]">
          <Upload size={18} />
          {previewUrl ? '다른 손 이미지 업로드' : '손 이미지 업로드'}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleImageChange}
          />
        </label>

        {!isBusy && status !== 'detected' ? (
          <button
            type="button"
            onClick={onSkipPhoto}
            className="mt-3 block text-sm font-medium text-ink-soft underline decoration-ink-soft/40 underline-offset-4 transition hover:text-ink"
          >
            사진 없이 사주만 보기
          </button>
        ) : null}

        {status === 'not-found' ? (
          <div className="mt-5 max-w-md rounded-xl border border-gold/35 bg-paper/82 p-4">
            <p className="text-sm leading-7 text-gold-dark">
              이미지에서 손을 찾지 못했습니다. 손바닥 전체가 프레임 안에 들어오도록, 배경과 손의 경계가 또렷한 사진으로
              다시 시도해주세요.
            </p>
            <PhotoGuideTips variant="compact" className="mt-4" />
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRetryClick}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 bg-ivory px-4 py-2 text-xs font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
              >
                다른 사진으로 다시 시도
              </button>
              <button
                type="button"
                onClick={handleContinueWithoutHand}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-paper px-4 py-2 text-xs font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
              >
                손 모양 없이 계속하기
              </button>
            </div>
          </div>
        ) : null}

        {status === 'error' ? (
          <div className="mt-5 max-w-md rounded-xl border border-gold/35 bg-paper/82 p-4">
            <p className="text-sm leading-7 text-gold-dark">{errorMessage}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRetryClick}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 bg-ivory px-4 py-2 text-xs font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
              >
                다시 시도
              </button>
              <button
                type="button"
                onClick={handleContinueWithoutHand}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-paper px-4 py-2 text-xs font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
              >
                손 모양 없이 계속하기
              </button>
            </div>
          </div>
        ) : null}

        {status === 'detected' && features ? (
          <div className="mt-5 max-w-md rounded-xl border border-ink/10 bg-paper/80 p-4">
            <p className="text-sm font-semibold text-gold-dark">손 인식 완료</p>
            <ul className="mt-3 grid gap-1.5 text-sm leading-6 text-ink-soft">
              <li>{features.handedness === 'left' ? '왼손' : '오른손'}으로 인식했습니다.</li>
              <li>{HAND_TYPE_LABELS[features.handType]}</li>
            </ul>
            <button
              type="button"
              onClick={() => file && onConfirm(file, features)}
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]"
            >
              다음: 손금 따라 그리기
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default HandUpload
