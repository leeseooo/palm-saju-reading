import type { ElementBalanceItem } from '../types'
import CountUpNumber from './CountUpNumber'
import { useInView } from '../hooks/useInView'

interface ElementBalanceProps {
  elements: ElementBalanceItem[]
}

function ElementBalance({ elements }: ElementBalanceProps) {
  const { ref, isVisible } = useInView<HTMLDivElement>()

  return (
    <div ref={ref} className="grid grid-cols-5">
      {elements.map((element, index) => (
        <div
          key={element.name}
          className={`px-1 text-center sm:px-2 ${index > 0 ? 'border-l border-ink/10' : ''}`}
        >
          <p className="font-serif text-3xl text-ink sm:text-4xl">{element.name}</p>
          <p className="mt-6 font-serif text-2xl text-gold-dark sm:text-3xl" aria-hidden="true">
            <CountUpNumber value={element.count} start={isVisible} />
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">{element.label}</p>
          <p className="mt-2 text-xs text-gold-dark">{element.strength}</p>
          <span className="sr-only">
            {element.label}({element.name}) 기운 {element.count}개, {element.strength}
          </span>
        </div>
      ))}
    </div>
  )
}

export default ElementBalance
