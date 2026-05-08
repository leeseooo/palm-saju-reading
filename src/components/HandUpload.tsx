import { Download, RotateCcw, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { OverlayVariant, PalmLineCalibration, PalmLineKey } from '../types'
import ImagePalmOverlay from './ImagePalmOverlay'
import PalmLineArt from './PalmLineArt'
import PalmLineLabeler from './PalmLineLabeler'
import type { PalmLinePrediction } from '../types'

const defaultCalibration: PalmLineCalibration = {
  scaleX: 1,
  scaleY: 1,
  shiftX: 0,
  shiftY: 0,
  edgeWeight: 0,
}

const lineOrder: PalmLineKey[] = ['heart', 'head', 'life', 'fate']

function buildAnnotationFileName(fileName?: string) {
  const baseName = fileName?.replace(/\.[^.]+$/, '') || 'palm-image'
  return `${baseName}.palm-lines.json`
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('이미지를 읽을 수 없습니다.'))
    }
    image.src = objectUrl
  })
}

async function estimatePalmLineCalibration(file: File): Promise<PalmLineCalibration> {
  try {
    const image = await loadImage(file)
    const canvas = document.createElement('canvas')
    const size = 96
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) {
      return defaultCalibration
    }

    context.drawImage(image, 0, 0, size, size)

    const { data } = context.getImageData(0, 0, size, size)
    let brightnessTotal = 0
    let edgeTotal = 0
    let edgeCenterX = 0
    let edgeCenterY = 0

    for (let y = 1; y < size - 1; y += 1) {
      for (let x = 1; x < size - 1; x += 1) {
        const index = (y * size + x) * 4
        const rightIndex = (y * size + x + 1) * 4
        const downIndex = ((y + 1) * size + x) * 4
        const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3
        const rightBrightness =
          (data[rightIndex] + data[rightIndex + 1] + data[rightIndex + 2]) / 3
        const downBrightness =
          (data[downIndex] + data[downIndex + 1] + data[downIndex + 2]) / 3
        const edge = Math.abs(brightness - rightBrightness) + Math.abs(brightness - downBrightness)

        brightnessTotal += brightness

        if (x > 18 && x < 82 && y > 18 && y < 86 && edge > 18) {
          edgeTotal += edge
          edgeCenterX += x * edge
          edgeCenterY += y * edge
        }
      }
    }

    const averageBrightness = brightnessTotal / ((size - 2) * (size - 2))
    const normalizedEdge = clamp(edgeTotal / 220000, 0, 1)
    const detectedX = edgeTotal ? edgeCenterX / edgeTotal : 50
    const detectedY = edgeTotal ? edgeCenterY / edgeTotal : 55
    const aspect = image.width / image.height

    return {
      scaleX: clamp(0.92 + aspect * 0.08 + normalizedEdge * 0.08, 0.9, 1.12),
      scaleY: clamp(1.03 - aspect * 0.04 + normalizedEdge * 0.06, 0.92, 1.12),
      shiftX: clamp((detectedX - 50) * 0.12, -4, 4),
      shiftY: clamp((detectedY - 55) * 0.1 + (averageBrightness > 150 ? 1 : -0.5), -4, 4),
      edgeWeight: normalizedEdge,
    }
  } catch {
    return defaultCalibration
  }
}

interface HandUploadProps {
  isAnalyzing: boolean
  loadingMessage: string
  progress: number
  overlayVariant: OverlayVariant
  showPalmMarks: boolean
  onImageSelected: (file: File) => void
}

function HandUpload({
  isAnalyzing,
  loadingMessage,
  progress,
  overlayVariant,
  showPalmMarks,
  onImageSelected,
}: HandUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [overlayCalibration, setOverlayCalibration] = useState(defaultCalibration)
  const [linePrediction, setLinePrediction] = useState<PalmLinePrediction | null>(null)
  const [isLabeling, setIsLabeling] = useState(false)
  const [activeLine, setActiveLine] = useState<PalmLineKey>('heart')
  const [selectedFileName, setSelectedFileName] = useState<string>()
  const objectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }

    if (!file) {
      setPreviewUrl(null)
      setOverlayCalibration(defaultCalibration)
      setLinePrediction(null)
      setIsLabeling(false)
      setActiveLine('heart')
      setSelectedFileName(undefined)
      return
    }

    const objectUrl = URL.createObjectURL(file)
    objectUrlRef.current = objectUrl
    setPreviewUrl(objectUrl)
    setLinePrediction(null)
    setIsLabeling(false)
    setActiveLine('heart')
    setSelectedFileName(file.name)
    onImageSelected(file)
    setOverlayCalibration(await estimatePalmLineCalibration(file))
  }

  const completedLineCount = lineOrder.filter(
    (line) => linePrediction?.lines[line]?.length === 4,
  ).length

  const resetActiveLine = () => {
    setLinePrediction((current) => ({
      source: 'manual-label',
      lines: {
        ...(current?.lines ?? {}),
        [activeLine]: [],
      },
    }))
  }

  const downloadAnnotation = () => {
    const annotation = {
      version: 1,
      image: selectedFileName ?? null,
      source: 'manual-label',
      coordinateSpace: 'displayed-image-percent',
      lines: linePrediction?.lines ?? {},
    }
    const blob = new Blob([JSON.stringify(annotation, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = buildAnnotationFileName(selectedFileName)
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:px-8 lg:px-10">
      <div className="order-2 md:order-1">
        <div
          className="relative overflow-hidden rounded-2xl border border-ink/10 bg-ivory p-4"
        >
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="업로드된 손 이미지"
                className="aspect-[4/5] w-full rounded-xl object-cover"
              />
              {showPalmMarks ? (
                <ImagePalmOverlay
                  variant={overlayVariant}
                  calibration={overlayCalibration}
                  prediction={linePrediction}
                />
              ) : null}
              {isLabeling ? (
                <PalmLineLabeler
                  activeLine={activeLine}
                  value={linePrediction}
                  onChange={setLinePrediction}
                  onActiveLineChange={setActiveLine}
                />
              ) : null}
              {isAnalyzing ? (
                <div className="absolute inset-4 grid place-items-center rounded-xl bg-black/48 text-center text-gold-dark backdrop-blur-[1px]">
                  <div>
                    <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border border-gold-dark/35 border-t-gold" />
                    <p className="text-sm font-semibold">{loadingMessage}</p>
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <PalmLineArt compact />
          )}
        </div>
      </div>
      <div className="order-1 md:order-2">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
          Palm Image
        </p>
        <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
          자연광의 손 이미지를 중심에 두고 기운의 흐름을 읽습니다.
        </h2>
        <p className="mt-5 leading-8 text-ink-soft">
          업로드가 끝나면 이미지 위에 감정선, 두뇌선, 생명선, 운명선을 바로 표시합니다. 분석 완료 후에는 손금 사주 해석 영역으로 자동 이동합니다.
        </p>
        <label className="mt-7 inline-flex cursor-pointer items-center gap-3 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink">
          <Upload size={18} />
          {previewUrl ? '다른 손 이미지 업로드' : '손 이미지 업로드'}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleImageChange}
          />
        </label>
        {previewUrl ? (
          <button
            type="button"
            className="ml-3 mt-7 inline-flex w-fit items-center gap-3 rounded-full border border-ink/20 bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-gold"
            onClick={() => setIsLabeling((current) => !current)}
          >
            {isLabeling ? '라벨링 종료' : '손금 라벨링'}
          </button>
        ) : null}
        {previewUrl && isLabeling ? (
          <div className="mt-5 max-w-md rounded-xl border border-ink/10 bg-paper/80 p-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ivory px-3 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-gold"
                onClick={resetActiveLine}
              >
                <RotateCcw size={14} />
                현재 선 초기화
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-ivory px-3 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-gold"
                onClick={() => setLinePrediction(null)}
              >
                <RotateCcw size={14} />
                전체 초기화
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-gold bg-black px-3 py-2 text-xs font-semibold text-ivory shadow-sm transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-45"
                disabled={completedLineCount === 0}
                onClick={downloadAnnotation}
              >
                <Download size={14} />
                JSON 내보내기
              </button>
            </div>
            <p className="mt-3 text-sm leading-7 text-ink-soft">
              감정선, 지능선, 생명선, 운명선을 차례로 선택하고 각 선의 흐름을 따라 4점을 찍으면 무료 학습 데이터로 쓸 수 있는 좌표가 만들어집니다.
            </p>
          </div>
        ) : null}
        {isAnalyzing ? (
          <div className="mt-6 max-w-md" role="status" aria-live="polite">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-gold-dark">
              <span>{loadingMessage}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default HandUpload
