import { useState } from 'react'
import clsx from 'clsx'
import { trackEvent } from '../lib/analytics'

interface RelatableAgreeListProps {
  sentences: string[]
}

/**
 * "이럴 때 나 같다" 문장마다 탭해서 공감 여부를 표시하는 가벼운 상호작용.
 * 서버로 전송되지 않는 순전히 로컬 상태이고, GA에는 몇 번째 문장에
 * 공감했는지만 익명으로 남긴다(재미/참여 유도 목적).
 */
function RelatableAgreeList({ sentences }: RelatableAgreeListProps) {
  const [agreed, setAgreed] = useState<boolean[]>(() => sentences.map(() => false))

  const toggle = (index: number) => {
    setAgreed((current) => {
      const next = [...current]
      next[index] = !next[index]
      trackEvent('personality_agree', { index, agreed: next[index] })
      return next
    })
  }

  const agreeCount = agreed.filter(Boolean).length

  return (
    <div>
      <ul className="flex flex-col gap-2.5">
        {sentences.map((sentence, index) => (
          <li key={index}>
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-pressed={agreed[index]}
              className={clsx(
                'flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition',
                agreed[index]
                  ? 'border-seal/60 bg-seal/[0.06]'
                  : 'border-ink/12 bg-paper/60 hover:border-ink/25',
              )}
            >
              <span className="flex-1 leading-6 text-ink-soft">{sentence}</span>
              <span
                className={clsx(
                  'mt-0.5 shrink-0 rounded-full border px-2.5 py-1 text-[11px] whitespace-nowrap',
                  agreed[index] ? 'border-seal bg-seal text-paper' : 'border-ink/20 text-ink-soft',
                )}
              >
                {agreed[index] ? '맞아요' : '맞아요?'}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-gold-dark" role="status">
        {sentences.length}개 중 {agreeCount}개 공감
      </p>
    </div>
  )
}

export default RelatableAgreeList
