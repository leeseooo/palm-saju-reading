import { Download } from 'lucide-react'
import type { ExportImageFormat } from '../types'

interface ReportActionsProps {
  isExporting: boolean
  onDownloadImage: (format: ExportImageFormat) => void
  onDownloadPdf: () => void
}

function ReportActions({ isExporting, onDownloadImage, onDownloadPdf }: ReportActionsProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      data-html2canvas-ignore="true"
    >
      <button
        type="button"
        onClick={onDownloadPdf}
        disabled={isExporting}
        className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
      >
        <Download size={18} />
        {isExporting ? '저장 중' : 'PDF'}
      </button>
      <button
        type="button"
        onClick={() => onDownloadImage('png')}
        disabled={isExporting}
        className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/50 bg-black px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
      >
        <Download size={18} />
        {isExporting ? '저장 중' : '이미지'}
      </button>
    </div>
  )
}

export default ReportActions
