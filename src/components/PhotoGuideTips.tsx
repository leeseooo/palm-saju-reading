type GuideState = 'good' | 'cropped' | 'offcenter' | 'shadowed' | 'tooClose'

// Positions/scales the same simple palm-and-fingers glyph used by PalmLineArt
// to sketch what "good" vs "avoid" looks like for each tip, inside a tiny
// square frame. No photos — just ink-style line art, consistent with the
// rest of the app.
const HAND_TRANSFORM: Record<GuideState, string> = {
  good: 'translate(32 36) scale(0.8)',
  cropped: 'translate(32 6) scale(1.05)',
  offcenter: 'translate(14 48) scale(0.6)',
  shadowed: 'translate(32 36) scale(0.8)',
  tooClose: 'translate(32 38) scale(1.55)',
}

function HandGlyphIcon({ state }: { state: GuideState }) {
  const isGood = state === 'good'
  const strokeColor = isGood ? '#b08a3c' : '#ab2b1f'

  return (
    <svg viewBox="0 0 64 64" className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true">
      <rect x="3" y="3" width="58" height="58" rx="6" fill="none" stroke="#15120e" strokeWidth="2" opacity="0.3" />
      <g transform={HAND_TRANSFORM[state]} stroke={strokeColor} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-10 10 Q-13 -6 0 -9 Q13 -6 10 10 Q10 20 0 22 Q-10 20 -10 10 Z" />
        <line x1="-7" y1="-9" x2="-8" y2="-21" />
        <line x1="-2" y1="-10" x2="-3" y2="-24" />
        <line x1="3" y1="-10" x2="4" y2="-24" />
        <line x1="8" y1="-9" x2="9" y2="-20" />
      </g>
      {state === 'shadowed' ? <polygon points="3,3 61,3 61,61 30,61" fill="#15120e" opacity="0.38" /> : null}
      {isGood ? (
        <path d="M46 44 L50 49 L58 38" stroke="#b08a3c" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <g stroke="#ab2b1f" strokeWidth="3.2" strokeLinecap="round">
          <line x1="44" y1="40" x2="54" y2="50" />
          <line x1="54" y1="40" x2="44" y2="50" />
        </g>
      )}
    </svg>
  )
}

interface TipDef {
  key: string
  label: string
  avoidState: Exclude<GuideState, 'good'>
}

const ALL_TIPS: TipDef[] = [
  { key: 'fingers', label: '손가락 끝까지 다 나오게', avoidState: 'cropped' },
  { key: 'center', label: '손바닥이 화면 가운데', avoidState: 'offcenter' },
  { key: 'light', label: '밝고 고른 빛으로', avoidState: 'shadowed' },
  { key: 'distance', label: '한 뼘 정도 거리에서', avoidState: 'tooClose' },
]

// The two most likely culprits when MediaPipe reports "손을 찾지 못했어요":
// fingers cropped out of frame, or the camera held too close.
const FOCUS_TIP_KEYS = ['fingers', 'distance']

interface PhotoGuideTipsProps {
  variant?: 'full' | 'compact'
  className?: string
}

function PhotoGuideTips({ variant = 'full', className }: PhotoGuideTipsProps) {
  const tips = variant === 'compact' ? ALL_TIPS.filter((tip) => FOCUS_TIP_KEYS.includes(tip.key)) : ALL_TIPS

  return (
    <div className={className}>
      <p className="mb-2 text-xs font-semibold tracking-[0.1em] text-gold-dark">좋은 예와 피할 예</p>
      <div className={variant === 'compact' ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-4 gap-1.5 sm:gap-2.5'}>
        {tips.map((tip) => (
          <div
            key={tip.key}
            className="flex flex-col items-center gap-1 rounded-xl border border-ink/10 bg-paper/70 px-1.5 py-2 text-center"
          >
            <div className="flex items-center gap-1">
              <HandGlyphIcon state="good" />
              <HandGlyphIcon state={tip.avoidState} />
            </div>
            <p className="text-[10px] leading-tight text-ink-soft">{tip.label}</p>
          </div>
        ))}
      </div>
      {variant === 'full' ? (
        <p className="mt-2 text-xs leading-5 text-ink-soft">배경은 단순할수록 손 모양이 또렷하게 보입니다.</p>
      ) : null}
    </div>
  )
}

export default PhotoGuideTips
