import { useMemo } from 'react'
import type { SajuResult } from '../types'
import { computeIljin } from '../lib/saju'
import RevealOnView from './RevealOnView'

interface TodayFortuneCardProps {
  saju: SajuResult
}

/** 오늘의 운세(일진). 리포트 맨 위, 짧고 한눈에 들어오는 카드 하나로 보여준다. */
function TodayFortuneCard({ saju }: TodayFortuneCardProps) {
  const iljin = useMemo(() => computeIljin(saju), [saju])
  const today = useMemo(() => new Date(), [])
  const dateLabel = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`

  return (
    <section className="mx-auto max-w-6xl px-5 pt-10 md:px-8 lg:px-10">
      <RevealOnView className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-ink/12 bg-paper/70 px-5 py-4">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-3xl text-ink">{iljin.pillar.hanja}</span>
          <span className="text-xs text-ink-soft">{dateLabel} 일진</span>
        </div>
        <p className="flex-1 min-w-[200px] text-sm leading-6 text-ink-soft">{iljin.reading}</p>
        <div className="ml-auto flex items-center gap-4 text-xs text-gold-dark">
          <span>오늘의 키워드 {iljin.keyword}</span>
          {iljin.goodHourRange ? <span>좋은 시간대 {iljin.goodHourRange}</span> : null}
        </div>
      </RevealOnView>
    </section>
  )
}

export default TodayFortuneCard
