import { Link2, RotateCcw, Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { canvasToBlob } from '../utils/reportExport'
import { isKakaoShareAvailable, shareResultImage, shareViaKakao } from '../lib/share/shareActions'
import { buildShareUrl } from '../lib/share/resultUrl'
import { trackEvent } from '../lib/analytics'
import type { HandFeatures, PalmAnalysis, SajuInput, SajuResult } from '../types'
import Card from './Card'
import ResultShareCard from './ResultShareCard'
import SectionHeader from './SectionHeader'

interface ShareSectionProps {
  analysis: PalmAnalysis
  saju: SajuResult
  sajuInput: SajuInput
  hand: HandFeatures
  onReset: () => void
}

function ShareSection({ analysis, saju, sajuInput, hand, onReset }: ShareSectionProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [status, setStatus] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  const shareUrl = buildShareUrl(sajuInput)

  const captureCard = async () => {
    const { default: html2canvas } = await import('html2canvas')
    if (!cardRef.current) throw new Error('공유 카드를 찾을 수 없습니다.')
    return html2canvas(cardRef.current, { backgroundColor: '#efe6d5', scale: 1, useCORS: true, logging: false })
  }

  const handleShareImage = async () => {
    setIsBusy(true)
    setStatus('')
    trackEvent('share_click', { method: 'image' })

    try {
      const canvas = await captureCard()
      const blob = await canvasToBlob(canvas, 'image/png', 0.95)
      const result = await shareResultImage({
        blob,
        fileName: 'palm-saju-reading.png',
        title: '손금 사주 리딩',
        text: analysis.finalSections[0]?.body ?? analysis.finalReading,
        url: shareUrl,
      })
      setStatus(result === 'shared' ? '공유 시트를 열었습니다.' : '이미지를 저장하고 링크를 복사했습니다.')
    } catch (error) {
      console.error(error)
      setStatus('이미지 공유 중 문제가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setIsBusy(false)
    }
  }

  const handleCopyLink = async () => {
    trackEvent('share_click', { method: 'link' })
    try {
      await navigator.clipboard.writeText(shareUrl)
      setStatus('링크를 복사했습니다.')
    } catch {
      setStatus(shareUrl)
    }
  }

  const handleKakaoShare = async () => {
    trackEvent('share_click', { method: 'kakao' })
    try {
      const ogImageUrl = `${window.location.origin}/api/og?${new URL(shareUrl).searchParams.toString()}`
      await shareViaKakao({
        title: '손금 사주 리딩',
        description: analysis.finalSections[0]?.body ?? analysis.finalReading,
        imageUrl: ogImageUrl,
        linkUrl: shareUrl,
      })
    } catch (error) {
      console.error(error)
      setStatus('카카오 공유를 열지 못했습니다.')
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="共有"
        title="결과 공유하기"
        description="사진은 공유 이미지에도 들어가지 않습니다. 링크에는 생년월일 같은 사주 입력값만 담겨서, 받는 사람이 자기 손 사진만 새로 올리면 됩니다."
      />
      <Card className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleShareImage}
          disabled={isBusy}
          className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
        >
          <Share2 size={18} />
          {isBusy ? '준비 중' : '이미지로 공유하기'}
        </button>
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
        >
          <Link2 size={18} />
          링크 복사
        </button>
        {isKakaoShareAvailable() ? (
          <button
            type="button"
            onClick={handleKakaoShare}
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
          >
            카카오로 공유
          </button>
        ) : null}
        <button
          type="button"
          onClick={onReset}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:border-gold active:scale-[0.97]"
        >
          <RotateCcw size={18} />
          처음부터 다시
        </button>
        {status ? (
          <p className="w-full text-sm text-ink-soft" role="status">
            {status}
          </p>
        ) : null}
      </Card>

      <div style={{ position: 'fixed', top: 0, left: -99999, pointerEvents: 'none' }} aria-hidden="true">
        <ResultShareCard ref={cardRef} analysis={analysis} saju={saju} hand={hand} />
      </div>
    </section>
  )
}

export default ShareSection
