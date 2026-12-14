import { useMemo } from 'react'
import type { SajuResult } from '../types'
import { computeShinsal } from '../lib/saju'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

interface ShinsalHighlightsProps {
  saju: SajuResult
}

/** 명식에서 확인되는 신살만 골라 보여준다. 없으면 섹션 자체를 숨긴다. */
function ShinsalHighlights({ saju }: ShinsalHighlightsProps) {
  const items = useMemo(() => computeShinsal(saju), [saju])

  if (items.length === 0) return null

  return (
    <section className="mx-auto max-w-6xl px-5 pb-12 md:px-8 lg:px-10">
      <SectionHeader eyebrow="神殺" title="눈에 띄는 신살" description="명식에서 확인되는 신살만 짚었습니다." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item, index) => (
          <RevealOnView key={item.key} delayMs={index * 90} className="flex items-baseline gap-3">
            <span aria-hidden="true" className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-seal" />
            <p className="leading-7 text-ink-soft">
              <span className="font-serif text-ink">
                {item.label}({item.hanja})
              </span>
              <span className="ml-2">{item.phrase}</span>
            </p>
          </RevealOnView>
        ))}
      </ul>
    </section>
  )
}

export default ShinsalHighlights
