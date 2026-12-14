import type { AppStep } from '../hooks/useAppFlow'

const STEPS: Array<{ step: AppStep; ordinal: string; label: string }> = [
  { step: 'saju', ordinal: '一', label: '사주' },
  { step: 'upload', ordinal: '二', label: '손 사진' },
  { step: 'lines', ordinal: '三', label: '손금' },
  { step: 'report', ordinal: '四', label: '리포트' },
]

interface StepIndicatorProps {
  current: AppStep
}

function StepIndicator({ current }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((item) => item.step === current)

  return (
    <nav aria-label="진행 단계" className="mx-auto max-w-6xl px-5 pb-6 pt-4 md:px-8 lg:px-10">
      <ol className="flex items-center">
        {STEPS.map((item, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex

          return (
            <li key={item.step} className="flex min-w-0 flex-1 items-center last:flex-none">
              <div className="flex min-w-0 flex-col items-center gap-1.5">
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-serif text-[11px] transition-colors ${
                    isCurrent
                      ? 'bg-seal text-paper'
                      : isDone
                        ? 'bg-ink text-paper'
                        : 'border border-ink/25 text-ink-soft'
                  }`}
                >
                  {item.ordinal}
                </span>
                <span
                  className={`max-w-14 text-center text-[10px] leading-tight tracking-wide text-nowrap ${isCurrent ? 'text-ink' : 'text-ink-soft/70'}`}
                >
                  {item.label}
                </span>
              </div>
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`mx-2 h-px flex-1 ${isDone ? 'bg-ink/50' : 'bg-ink/15'}`}
                />
              ) : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default StepIndicator
