const EXPORT_BACKGROUND = '#efe6d5'
const EXPORT_SCALE = Math.min(window.devicePixelRatio || 2, 2)
const UNSUPPORTED_COLOR_PATTERN = /(oklab|oklch|lab\(|lch\(|color-mix|display-p3)/i

const exportPalette = {
  black: '#0b0907',
  ink: '#15120e',
  inkSoft: '#5c5146',
  ivory: '#f6f0e3',
  paper: '#fbf6ea',
  brown: '#3f2d22',
  gold: '#b08a3c',
  goldDark: '#80611f',
  hanji: EXPORT_BACKGROUND,
  seal: '#ab2b1f',
}

type ExportColorType = 'text' | 'background' | 'border'
type StyleDeclarationWithWebkit = CSSStyleDeclaration & {
  webkitBackdropFilter?: string
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace('#', '')
  const value = parseInt(normalized, 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

function hasUnsupportedColor(value: string) {
  return typeof value === 'string' && UNSUPPORTED_COLOR_PATTERN.test(value)
}

function toExportColor(value: string, fallback = 'transparent') {
  if (!value || value === 'initial' || hasUnsupportedColor(value)) {
    return fallback
  }

  return value
}

function getClassText(element: Element) {
  return element.getAttribute('class') || ''
}

function classIncludes(element: Element, token: string) {
  return getClassText(element).split(/\s+/).includes(token)
}

function findColorFallback(element: Element, type: ExportColorType) {
  const classText = getClassText(element)
  const isBackground = type === 'background'
  const isBorder = type === 'border'
  const isText = type === 'text'

  if (isText) {
    if (classIncludes(element, 'text-gold-dark/72')) return hexToRgba(exportPalette.goldDark, 0.72)
    if (classIncludes(element, 'text-gold-dark/82')) return hexToRgba(exportPalette.goldDark, 0.82)
    if (classIncludes(element, 'text-gold-dark/88')) return hexToRgba(exportPalette.goldDark, 0.88)
    if (classIncludes(element, 'text-gold-dark')) return exportPalette.goldDark
    if (classIncludes(element, 'text-gold')) return exportPalette.gold
    if (classIncludes(element, 'text-ink-soft/80')) return hexToRgba(exportPalette.inkSoft, 0.8)
    if (classIncludes(element, 'text-ink-soft')) return exportPalette.inkSoft
    if (classIncludes(element, 'text-ink')) return exportPalette.ink
    if (classIncludes(element, 'text-brown')) return exportPalette.brown
    if (classIncludes(element, 'text-ivory')) return exportPalette.ivory
    if (classIncludes(element, 'text-seal')) return exportPalette.seal
    if (classIncludes(element, 'text-paper')) return exportPalette.paper
  }

  if (isBackground) {
    if (classIncludes(element, 'bg-black/10')) return hexToRgba(exportPalette.black, 0.1)
    if (classIncludes(element, 'bg-black/48')) return hexToRgba(exportPalette.black, 0.48)
    if (classIncludes(element, 'bg-black/62')) return hexToRgba(exportPalette.black, 0.62)
    if (classIncludes(element, 'bg-black/72')) return hexToRgba(exportPalette.black, 0.72)
    if (classIncludes(element, 'bg-black/88')) return hexToRgba(exportPalette.black, 0.88)
    if (classIncludes(element, 'bg-gold-dark/8')) return hexToRgba(exportPalette.goldDark, 0.08)
    if (classIncludes(element, 'bg-gold-dark/14')) return hexToRgba(exportPalette.goldDark, 0.14)
    if (classIncludes(element, 'bg-ink/10')) return hexToRgba(exportPalette.ink, 0.1)
    if (classIncludes(element, 'bg-ivory/65')) return hexToRgba(exportPalette.ivory, 0.65)
    if (classIncludes(element, 'bg-paper/60')) return hexToRgba(exportPalette.paper, 0.6)
    if (classIncludes(element, 'bg-paper/70')) return hexToRgba(exportPalette.paper, 0.7)
    if (classIncludes(element, 'bg-paper/82')) return hexToRgba(exportPalette.paper, 0.82)
    if (classIncludes(element, 'bg-paper/90')) return hexToRgba(exportPalette.paper, 0.9)
    if (classIncludes(element, 'bg-black')) return exportPalette.black
    if (classIncludes(element, 'bg-gold')) return exportPalette.gold
    if (classIncludes(element, 'bg-hanji')) return exportPalette.hanji
    if (classIncludes(element, 'bg-ivory')) return exportPalette.ivory
    if (classIncludes(element, 'bg-seal')) return exportPalette.seal
  }

  if (isBorder) {
    if (classIncludes(element, 'border-gold-dark/20')) return hexToRgba(exportPalette.goldDark, 0.2)
    if (classIncludes(element, 'border-gold-dark/35')) return hexToRgba(exportPalette.goldDark, 0.35)
    if (classIncludes(element, 'border-gold/20')) return hexToRgba(exportPalette.gold, 0.2)
    if (classIncludes(element, 'border-gold/25')) return hexToRgba(exportPalette.gold, 0.25)
    if (classIncludes(element, 'border-gold/30')) return hexToRgba(exportPalette.gold, 0.3)
    if (classIncludes(element, 'border-gold/35')) return hexToRgba(exportPalette.gold, 0.35)
    if (classIncludes(element, 'border-gold/40')) return hexToRgba(exportPalette.gold, 0.4)
    if (classIncludes(element, 'border-gold/50')) return hexToRgba(exportPalette.gold, 0.5)
    if (classIncludes(element, 'border-ink/10')) return hexToRgba(exportPalette.ink, 0.1)
    if (classIncludes(element, 'border-ink/12')) return hexToRgba(exportPalette.ink, 0.12)
    if (classIncludes(element, 'border-ink/15')) return hexToRgba(exportPalette.ink, 0.15)
    if (classIncludes(element, 'border-ink/25')) return hexToRgba(exportPalette.ink, 0.25)
    if (classIncludes(element, 'border-paper/70')) return hexToRgba(exportPalette.paper, 0.7)
    if (classIncludes(element, 'border-seal')) return exportPalette.seal
    if (classIncludes(element, 'border-t-gold') && classText.includes('border-t-gold')) {
      return exportPalette.gold
    }
  }

  return null
}

function applyExportSafeStyles(sourceElement: Element, cloneElement: HTMLElement | SVGElement) {
  const computed = window.getComputedStyle(sourceElement)
  const computedWithWebkit = computed as StyleDeclarationWithWebkit
  const textFallback = findColorFallback(sourceElement, 'text') || exportPalette.ink
  const backgroundFallback = findColorFallback(sourceElement, 'background') || 'transparent'
  const borderFallback = findColorFallback(sourceElement, 'border') || 'transparent'

  cloneElement.style.color = toExportColor(computed.color, textFallback)
  cloneElement.style.backgroundColor = toExportColor(computed.backgroundColor, backgroundFallback)
  cloneElement.style.borderTopColor = toExportColor(computed.borderTopColor, borderFallback)
  cloneElement.style.borderRightColor = toExportColor(computed.borderRightColor, borderFallback)
  cloneElement.style.borderBottomColor = toExportColor(computed.borderBottomColor, borderFallback)
  cloneElement.style.borderLeftColor = toExportColor(computed.borderLeftColor, borderFallback)
  cloneElement.style.outlineColor = toExportColor(computed.outlineColor, textFallback)
  cloneElement.style.textDecorationColor = toExportColor(computed.textDecorationColor, textFallback)

  if (hasUnsupportedColor(computed.boxShadow)) {
    cloneElement.style.boxShadow = classIncludes(
      sourceElement,
      'shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]',
    )
      ? 'inset 0 1px 0 rgba(255, 255, 255, 0.5)'
      : 'none'
  }

  if (cloneElement instanceof SVGElement) {
    cloneElement.style.fill = toExportColor(computed.fill, textFallback)
    cloneElement.style.stroke = toExportColor(computed.stroke, textFallback)
  }

  if (computed.backdropFilter !== 'none' || computedWithWebkit.webkitBackdropFilter !== 'none') {
    cloneElement.style.backdropFilter = 'none'
    ;(cloneElement.style as StyleDeclarationWithWebkit).webkitBackdropFilter = 'none'
  }
}

// Scroll-reveal / stamp-in animations default to a hidden or mid-animation
// state until they actually run in the browser. The export can be triggered
// before a section has ever scrolled into view, so force every animated
// element to its fully-settled end state in the clone, regardless of where
// the real DOM's animation currently is.
const SCROLL_REVEAL_CLASSES = ['reveal-on-view', 'step-enter', 'seal-stamp-in']

function neutralizeScrollRevealAnimations(clonedRoot: HTMLElement) {
  SCROLL_REVEAL_CLASSES.forEach((className) => {
    clonedRoot.querySelectorAll(`.${className}`).forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      node.style.animation = 'none'
      node.style.opacity = '1'
      node.style.transform = 'none'
      node.style.filter = 'none'
    })
  })
}

function sanitizeClonedReport(sourceRoot: HTMLElement, clonedDocument: Document) {
  const clonedRoot = clonedDocument.querySelector('[data-export-report="true"]')

  if (!(clonedRoot instanceof HTMLElement)) return

  clonedRoot.style.backgroundColor = EXPORT_BACKGROUND
  neutralizeScrollRevealAnimations(clonedRoot)

  const sourceElements = [sourceRoot, ...sourceRoot.querySelectorAll('*')]
  const clonedElements = [clonedRoot, ...clonedRoot.querySelectorAll('*')]

  sourceElements.forEach((sourceElement, index) => {
    const cloneElement = clonedElements[index]

    if (cloneElement instanceof HTMLElement || cloneElement instanceof SVGElement) {
      applyExportSafeStyles(sourceElement, cloneElement)
    }
  })
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
          return
        }

        reject(new Error('이미지 파일을 생성하지 못했습니다.'))
      },
      type,
      quality,
    )
  })
}

export async function captureReportCanvas(reportElement: HTMLElement) {
  const { default: html2canvas } = await import('html2canvas')

  if (!reportElement) {
    throw new Error('저장할 리포트 영역을 찾을 수 없습니다.')
  }

  return html2canvas(reportElement, {
    allowTaint: false,
    backgroundColor: EXPORT_BACKGROUND,
    foreignObjectRendering: false,
    imageTimeout: 15000,
    logging: false,
    removeContainer: true,
    scale: EXPORT_SCALE,
    scrollX: 0,
    scrollY: -window.scrollY,
    useCORS: true,
    windowHeight: document.documentElement.scrollHeight,
    windowWidth: document.documentElement.scrollWidth,
    onclone: (clonedDocument) => sanitizeClonedReport(reportElement, clonedDocument),
  })
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export { EXPORT_BACKGROUND }
