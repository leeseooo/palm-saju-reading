// Web Share API (with image file) + clipboard/download fallback, and an
// optional Kakao share button wired up only when VITE_KAKAO_JS_KEY is set.

declare global {
  interface Window {
    Kakao?: {
      isInitialized: () => boolean
      init: (key: string) => void
      Share: {
        sendDefault: (options: Record<string, unknown>) => void
      }
    }
  }
}

export function isKakaoShareAvailable(): boolean {
  return Boolean(import.meta.env.VITE_KAKAO_JS_KEY)
}

let kakaoLoadPromise: Promise<void> | null = null

function loadKakaoSdk(): Promise<void> {
  if (window.Kakao) return Promise.resolve()

  kakaoLoadPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    // No Subresource Integrity hash here on purpose: Kakao rotates this
    // bundle's contents without rotating the URL, so a pinned hash breaks
    // on their side, not ours. See README for the tradeoff.
    script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('카카오 SDK를 불러오지 못했습니다.'))
    document.head.appendChild(script)
  })

  return kakaoLoadPromise
}

export async function shareViaKakao(options: { title: string; description: string; imageUrl: string; linkUrl: string }) {
  const key = import.meta.env.VITE_KAKAO_JS_KEY
  if (!key) throw new Error('VITE_KAKAO_JS_KEY가 설정되지 않았습니다.')

  await loadKakaoSdk()
  const kakao = window.Kakao
  if (!kakao) throw new Error('카카오 SDK 로드에 실패했습니다.')

  if (!kakao.isInitialized()) {
    kakao.init(key)
  }

  kakao.Share.sendDefault({
    objectType: 'feed',
    content: {
      title: options.title,
      description: options.description,
      imageUrl: options.imageUrl,
      link: { mobileWebUrl: options.linkUrl, webUrl: options.linkUrl },
    },
    buttons: [
      {
        title: '나도 리딩 받기',
        link: { mobileWebUrl: options.linkUrl, webUrl: options.linkUrl },
      },
    ],
  })
}

export interface ShareImagePayload {
  blob: Blob
  fileName: string
  title: string
  text: string
  url: string
}

export async function shareResultImage(payload: ShareImagePayload): Promise<'shared' | 'downloaded'> {
  const file = new File([payload.blob], payload.fileName, { type: payload.blob.type })
  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })

  if (canShareFiles) {
    await navigator.share({ files: [file], title: payload.title, text: payload.text })
    return 'shared'
  }

  // Fallback: download the image and copy the link so the user can share manually.
  const url = URL.createObjectURL(payload.blob)
  const link = document.createElement('a')
  link.href = url
  link.download = payload.fileName
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(payload.url).catch(() => undefined)
  }

  return 'downloaded'
}
