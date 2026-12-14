// Minimal GA4 wrapper. Does nothing (no network call, no script tag) when
// VITE_GA_ID is unset, so the app works and builds the same without it.
export type AnalyticsEvent =
  | 'upload'
  | 'hand_detected'
  | 'hand_not_found'
  | 'hand_skip'
  | 'photo_skip'
  | 'lines_traced'
  | 'lines_skipped'
  | 'saju_submitted'
  | 'result_view'
  | 'share_click'
  | 'export_click'
  | 'personality_agree'

type GtagFn = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: GtagFn
  }
}

let initialized = false

function getGaId(): string | undefined {
  return import.meta.env.VITE_GA_ID
}

export function initAnalytics() {
  const gaId = getGaId()
  if (!gaId || initialized || typeof document === 'undefined') return
  initialized = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args)
  }
  window.gtag('js', new Date())
  window.gtag('config', gaId)
}

export function trackEvent(event: AnalyticsEvent, params: Record<string, string | number | boolean> = {}) {
  if (!getGaId()) return
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', event, params)
}
