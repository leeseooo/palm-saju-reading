import type { Landmark } from '../types'

// Standard MediaPipe hand skeleton topology (wrist=0 ... pinky tip=20).
const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

interface HandLandmarkOverlayProps {
  landmarks: Landmark[]
  /** Stagger the points/lines in one by one instead of showing the full skeleton at once. */
  animateIn?: boolean
}

/**
 * Draws the detected hand skeleton on top of the uploaded image. The parent
 * must render the <img> at its natural aspect ratio (no object-cover crop)
 * so that these normalized 0..1 landmark coordinates line up pixel-for-pixel
 * with an inset-0 overlay.
 */
function HandLandmarkOverlay({ landmarks, animateIn = false }: HandLandmarkOverlayProps) {
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {HAND_CONNECTIONS.map(([start, end], index) => (
        <line
          key={`${start}-${end}`}
          x1={landmarks[start].x}
          y1={landmarks[start].y}
          x2={landmarks[end].x}
          y2={landmarks[end].y}
          stroke="#b08a3c"
          strokeWidth={0.0045}
          strokeLinecap="round"
          className={animateIn ? 'point-snap-in' : undefined}
          style={
            animateIn
              ? { animationDelay: `${index * 28}ms`, transformBox: 'fill-box', transformOrigin: 'center' }
              : undefined
          }
        />
      ))}
      {landmarks.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={index === 0 ? 0.014 : 0.009}
          fill="#b08a3c"
          stroke="#0b0907"
          strokeWidth={0.002}
          className={animateIn ? 'point-snap-in' : undefined}
          style={
            animateIn
              ? {
                  animationDelay: `${HAND_CONNECTIONS.length * 28 + index * 22}ms`,
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                }
              : undefined
          }
        />
      ))}
    </svg>
  )
}

export default HandLandmarkOverlay
