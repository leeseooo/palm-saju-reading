import { Circle, Flame, Gem, Leaf, Waves } from 'lucide-react'
import type { ElementBalanceItem, ElementName } from '../types'

const icons = {
  목: Leaf,
  화: Flame,
  토: Circle,
  금: Gem,
  수: Waves,
} satisfies Record<ElementName, typeof Leaf>

interface ElementBalanceProps {
  elements: ElementBalanceItem[]
}

function ElementBalance({ elements }: ElementBalanceProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {elements.map((element) => {
        const Icon = icons[element.name]
        return (
          <div
            key={element.name}
            className="rounded-xl border border-ink/10 bg-ivory/65 p-4 text-center"
          >
            <Icon className="mx-auto mb-3 text-gold" size={22} strokeWidth={1.5} />
            <p className="font-serif text-2xl text-ink">{element.name}</p>
            <p className="mt-1 text-xs text-ink-soft">{element.label}</p>
            <p className="mt-3 rounded-full border border-gold/25 px-2 py-1 text-xs text-gold-dark">
              {element.strength}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default ElementBalance
