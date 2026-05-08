import { useState } from 'react'
import {
  EXPORT_BACKGROUND,
  canvasToBlob,
  captureReportCanvas,
  downloadBlob,
} from '../utils/reportExport'

const REPORT_FILE_NAME = 'palm-saju-reading-report'

export function useReportExport(reportRef) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState('')

  const runExport = async (exportTask, fallbackMessage) => {
    if (!reportRef.current || isExporting) return

    setIsExporting(true)
    setExportError('')

    try {
      await exportTask(reportRef.current)
    } catch (error) {
      console.error(error)
      setExportError(error?.message || fallbackMessage)
    } finally {
      setIsExporting(false)
    }
  }

  const downloadPdf = () =>
    runExport(async (reportElement) => {
      const [{ default: jsPDF }, canvas] = await Promise.all([
        import('jspdf'),
        captureReportCanvas(reportElement),
      ])
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const pageCanvas = document.createElement('canvas')
      const pageContext = pageCanvas.getContext('2d')
      const pageCanvasHeight = Math.floor((canvas.width * pageHeight) / pageWidth)
      let renderedHeight = 0
      let pageIndex = 0

      pageCanvas.width = canvas.width

      while (renderedHeight < canvas.height) {
        const sliceHeight = Math.min(pageCanvasHeight, canvas.height - renderedHeight)

        pageCanvas.height = sliceHeight
        pageContext.fillStyle = EXPORT_BACKGROUND
        pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
        pageContext.drawImage(
          canvas,
          0,
          renderedHeight,
          canvas.width,
          sliceHeight,
          0,
          0,
          pageCanvas.width,
          sliceHeight,
        )

        if (pageIndex > 0) {
          pdf.addPage()
        }

        const pageImage = pageCanvas.toDataURL('image/png')
        const renderedPageHeight = (sliceHeight * pageWidth) / canvas.width
        pdf.addImage(pageImage, 'PNG', 0, 0, pageWidth, renderedPageHeight)

        renderedHeight += sliceHeight
        pageIndex += 1
      }

      pdf.save(`${REPORT_FILE_NAME}.pdf`)
    }, '파일 저장 중 문제가 발생했습니다. 이미지를 다시 업로드한 뒤 시도해주세요.')

  const downloadImage = (format) =>
    runExport(async (reportElement) => {
      const canvas = await captureReportCanvas(reportElement)
      const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png'
      const extension = format === 'jpg' ? 'jpg' : 'png'
      const blob = await canvasToBlob(canvas, mimeType, 0.95)

      downloadBlob(blob, `${REPORT_FILE_NAME}.${extension}`)
    }, '이미지 저장 중 문제가 발생했습니다. 이미지를 다시 업로드한 뒤 시도해주세요.')

  return {
    downloadImage,
    downloadPdf,
    exportError,
    isExporting,
  }
}
