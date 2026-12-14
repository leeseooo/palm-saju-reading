import type { ElementName } from '../../types'

/**
 * 오행 5색. 채도를 낮춘 먹색 계열로 골라서 한지 배경(명식표) 위에서는
 * WCAG AA(4.5:1) 이상, 검은 카드 위에서는 큰 글자 기준(3:1) 안팎의 대비를
 * 유지하도록 맞췄다. Tailwind 유틸리티 클래스 대신 인라인 style로 바로
 * 적용하기 때문에, html2canvas 내보내기 경로(oklch를 못 읽는 문제)에도
 * 영향을 받지 않는다.
 */
export const ELEMENT_COLORS: Record<ElementName, string> = {
  목: '#3f6b4a',
  화: '#8a4a33',
  토: '#7a6236',
  금: '#52616b',
  수: '#3a5a73',
}
