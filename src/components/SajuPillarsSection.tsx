import { useState } from 'react'
import type { ElementName, MyeongSikColumn, SajuResult } from '../types'
import { ELEMENT_COLORS, glyphMeaning } from '../lib/saju'
import RevealOnView from './RevealOnView'
import SectionHeader from './SectionHeader'

const STRENGTH_LABEL: Record<SajuResult['strength'], string> = {
  strong: '신강(身強)',
  weak: '신약(身弱)',
  balanced: '중화(中和)',
}

interface ColumnDef {
  key: 'time' | 'day' | 'month' | 'year'
  label: string
}

// 전통 명식표는 오른쪽에서 왼쪽으로 년주 -> 월주 -> 일주 -> 시주 순으로
// 읽는다. 왼쪽부터 쓰는 이 화면에서는 그 순서를 그대로 뒤집어
// 시주 -> 일주 -> 월주 -> 년주로 나열한다.
const COLUMN_DEFS: ColumnDef[] = [
  { key: 'time', label: '시주' },
  { key: 'day', label: '일주' },
  { key: 'month', label: '월주' },
  { key: 'year', label: '년주' },
]

interface GlyphButtonProps {
  hanja: string
  korean: string
  element: ElementName
  expandKey: string
  expanded: string | null
  onToggle: (key: string) => void
}

function GlyphButton({ hanja, korean, element, expandKey, expanded, onToggle }: GlyphButtonProps) {
  const isOpen = expanded === expandKey
  const meaning = glyphMeaning(hanja)
  const panelId = `glyph-meaning-${expandKey}`

  return (
    <div>
      <button
        type="button"
        onClick={() => onToggle(expandKey)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="mx-auto flex w-full flex-col items-center gap-1 rounded-lg py-1 transition hover:bg-ink/5 focus-visible:bg-ink/5"
      >
        <span className="font-serif text-4xl sm:text-5xl" style={{ color: ELEMENT_COLORS[element] }}>
          {hanja}
        </span>
        <span className="text-xs text-ink-soft">{korean}</span>
      </button>
      {isOpen && meaning ? (
        <p id={panelId} role="note" className="glyph-meaning-in mt-1 px-1 text-center text-xs leading-5 text-ink-soft">
          {meaning.summary}
        </p>
      ) : null}
    </div>
  )
}

function HiddenStemsRow({ column }: { column: MyeongSikColumn }) {
  if (column.hiddenStems.length === 0) return null
  return (
    <p className="text-center text-[11px] text-ink-soft/80">
      지장간{' '}
      {column.hiddenStems
        .map((entry) => (entry.main ? `[${entry.stem}]` : entry.stem))
        .join(' ')}
    </p>
  )
}

interface PillarColumnProps {
  def: ColumnDef
  pillar: SajuResult['pillars']['year'] | null
  column: MyeongSikColumn | null
  delayMs: number
  expanded: string | null
  onToggleGlyph: (key: string) => void
}

function PillarColumn({ def, pillar, column, delayMs, expanded, onToggleGlyph }: PillarColumnProps) {
  const emphasize = def.key === 'day'

  return (
    <RevealOnView
      delayMs={delayMs}
      className={`border-t-2 px-2 py-5 ${emphasize ? 'border-seal' : 'border-ink/15'}`}
    >
      <p className={`text-center text-xs tracking-[0.2em] ${emphasize ? 'text-seal' : 'text-ink-soft'}`}>
        {def.label}
      </p>

      {!pillar || !column ? (
        <p className="mt-6 text-center text-sm text-ink-soft">모름</p>
      ) : (
        <div className="mt-3 flex flex-col gap-1">
          <p className="text-center text-[11px] text-gold-dark">
            {def.key === 'day' ? '일원(日元)' : (column.stemTenGod ?? '')}
          </p>
          <GlyphButton
            hanja={pillar.hanja[0]}
            korean={pillar.korean[0]}
            element={pillar.stemElement}
            expandKey={`${def.key}-stem`}
            expanded={expanded}
            onToggle={onToggleGlyph}
          />
          <div className="my-1 h-px bg-ink/10" />
          <GlyphButton
            hanja={pillar.hanja[1]}
            korean={pillar.korean[1]}
            element={pillar.branchElement}
            expandKey={`${def.key}-branch`}
            expanded={expanded}
            onToggle={onToggleGlyph}
          />
          <p className="text-center text-[11px] text-gold-dark">{column.branchTenGod}</p>
          <HiddenStemsRow column={column} />
          {column.twelveStage ? (
            <p className="text-center text-[11px] text-ink-soft/80">12운성 {column.twelveStage}</p>
          ) : null}
        </div>
      )}
    </RevealOnView>
  )
}

interface SajuPillarsSectionProps {
  saju: SajuResult
}

function SajuPillarsSection({ saju }: SajuPillarsSectionProps) {
  const [expanded, setExpanded] = useState<string | null>(null)

  const onToggleGlyph = (key: string) => {
    setExpanded((current) => (current === key ? null : key))
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="四柱"
        title="명식(命式) 원국표"
        description={`일간은 ${saju.dayMasterStemKorean}(${saju.dayMasterStemHanja}), 오행으로는 ${saju.dayMasterElement} 기운입니다. 전체 구조는 ${STRENGTH_LABEL[saju.strength]}으로 읽힙니다. 글자를 누르면 짧은 풀이가 펼쳐집니다.`}
      />
      <div className="grid grid-cols-4 gap-x-1 sm:gap-x-3">
        {COLUMN_DEFS.map((def, index) => (
          <PillarColumn
            key={def.key}
            def={def}
            pillar={saju.pillars[def.key]}
            column={saju.myeongsik[def.key]}
            delayMs={index * 110}
            expanded={expanded}
            onToggleGlyph={onToggleGlyph}
          />
        ))}
      </div>
    </section>
  )
}

export default SajuPillarsSection
