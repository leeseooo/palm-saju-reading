import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

let scriptLoaded = false

function loadAdsenseScript(client: string) {
  if (scriptLoaded || typeof document === 'undefined') return
  scriptLoaded = true

  const script = document.createElement('script')
  script.async = true
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`
  script.crossOrigin = 'anonymous'
  document.head.appendChild(script)
}

/**
 * Renders a single AdSense display slot. Renders nothing (not even a
 * placeholder) when VITE_ADSENSE_CLIENT or VITE_ADSENSE_SLOT is unset, so
 * the app looks and builds the same without ad env vars configured.
 */
function AdSlot({ className }: { className?: string }) {
  const client = import.meta.env.VITE_ADSENSE_CLIENT
  const slot = import.meta.env.VITE_ADSENSE_SLOT
  const insRef = useRef<HTMLModElement | null>(null)

  useEffect(() => {
    if (!client || !slot) return
    loadAdsenseScript(client)

    try {
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
    } catch {
      // AdSense occasionally throws if called before its script finishes
      // loading; it self-recovers on the next render, so we just swallow it.
    }
  }, [client, slot])

  if (!client || !slot) return null

  return (
    <ins
      ref={insRef}
      className={`adsbygoogle block ${className ?? ''}`.trim()}
      style={{ display: 'block' }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  )
}

export default AdSlot
