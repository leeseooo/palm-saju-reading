import { ArrowRight, Download, RotateCcw, SkipForward } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import PalmLineLabeler from './PalmLineLabeler'
import SectionHeader from './SectionHeader'
import type { PalmLineKey, PalmLinePrediction } from '../types'

const lineOrder: PalmLineKey[] = ['heart', 'head', 'life', 'fate']

const strong = 'font-semibold text-ink'

const lineGuide: Record<PalmLineKey, { label: string; instruction: ReactNode }> = {
  heart: {
    label: '감정선',
    instruction: (
      <>
        <strong className={strong}>새끼손가락 아래부터 검지 쪽으로</strong> 이어지는 감정선을 따라 4개의 점을 순서대로 찍어주세요.
      </>
    ),
  },
  head: {
    label: '두뇌선',
    instruction: (
      <>
        <strong className={strong}>엄지와 검지 사이에서 시작해 손바닥을 가로지르는</strong> 두뇌선을 따라 4개의 점을 찍어주세요.
      </>
    ),
  },
  life: {
    label: '생명선',
    instruction: (
      <>
        <strong className={strong}>엄지 쪽 손바닥 가장자리를 둥글게 감싸는</strong> 생명선을 따라 4개의 점을 찍어주세요.
      </>
    ),
  },
  fate: {
    label: '운명선',
    instruction: (
      <>
        <strong className={strong}>손목에서 중지 쪽으로 세로로</strong> 이어지는 운명선을 따라 4개의 점을 찍어주세요. 선이 흐릿하면 건너뛰어도 괜찮습니다.
      </>
    ),
  },
}

interface LineTraceStepProps {
  imageUrl: string
  onComplete: (prediction: PalmLinePrediction) => void
  onSkip: () => void
}

function LineTraceStep({ imageUrl, onComplete, onSkip }: LineTraceStepProps) {
  const [activeLine, setActiveLine] = useState<PalmLineKey>('heart')
  const [prediction, setPrediction] = useState<PalmLinePrediction | null>(null)

  const activeIndex = lineOrder.indexOf(activeLine)
  const isLastLine = activeIndex === lineOrder.length - 1
  const tracedCount = lineOrder.filter((key) => prediction?.lines[key]?.length === 4).length

  const resetActiveLine = () => {
    setPrediction((current) => ({
      source: 'manual-label',
      lines: { ...(current?.lines ?? {}), [activeLine]: [] },
    }))
  }

  const goToNextLine = () => {
    if (!isLastLine) {
      setActiveLine(lineOrder[activeIndex + 1])
    }
  }

  const handleDone = () => {
    onComplete(prediction ?? { source: 'manual-label', lines: {} })
  }

  const downloadAnnotation = () => {
    const annotation = {
      version: 1,
      source: 'manual-label',
      coordinateSpace: 'displayed-image-percent',
      lines: prediction?.lines ?? {},
    }
    const blob = new Blob([JSON.stringify(annotation, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'palm-image.palm-lines.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="mx-auto grid max-w-6xl items-start gap-8 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:px-8 lg:px-10">
      <div className="order-2 md:order-1">
        <div className="relative overflow-hidden rounded-2xl border border-ink/10 bg-ivory p-4">
          <div className="relative">
            <img src={imageUrl} alt="손금을 따라 그릴 손 이미지" className="w-full rounded-xl" />
            <PalmLineLabeler
              activeLine={activeLine}
              value={prediction}
              onChange={setPrediction}
              onActiveLineChange={setActiveLine}
            />
          </div>
        </div>
      </div>
      <div className="order-1 md:order-2">
        <SectionHeader
          eyebrow="掌紋"
          title={`${lineGuide[activeLine].label}을 따라 그려주세요`}
          description={lineGuide[activeLine].instruction}
        />
        <p className="text-sm text-ink-soft">
          직접 그린 손금 데이터는 자동 인식보다 훨씬 정확합니다. 번거로우면 전체를 건너뛰어도 사주 리딩은 그대로
          제공됩니다. ({tracedCount}/4개 선 완료)
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetActiveLine}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-ivory px-4 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-gold active:scale-[0.97]"
          >
            <RotateCcw size={14} />
            현재 선 다시 그리기
          </button>
          {!isLastLine ? (
            <button
              type="button"
              onClick={goToNextLine}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/50 bg-black px-4 py-2 text-xs font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]"
            >
              다음 선
              <ArrowRight size={14} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={downloadAnnotation}
            disabled={tracedCount === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 bg-ivory px-4 py-2 text-xs font-semibold text-ink shadow-sm transition hover:border-gold active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download size={14} />
            JSON 내보내기
          </button>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDone}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/50 bg-black px-6 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]"
          >
            완료하고 리포트 보기
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-ink/15 bg-paper px-6 py-3 text-sm font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
          >
            <SkipForward size={16} />
            전체 건너뛰기
          </button>
        </div>
      </div>
    </section>
  )
}

export default LineTraceStep
