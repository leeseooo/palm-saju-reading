import SealStamp from './SealStamp'

function HeroSection() {
  return (
    <section className="relative mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end gap-6 px-5 pb-12 pt-20 md:grid md:min-h-[82svh] md:grid-cols-[auto_1fr] md:items-end md:gap-10 md:px-8 md:pb-16 lg:px-10">
      <p
        aria-hidden="true"
        className="hidden self-stretch text-sm leading-none tracking-[0.5em] text-ink-soft/60 md:block"
        style={{ writingMode: 'vertical-rl' }}
      >
        手相四柱
      </p>

      <div>
        <div className="mb-5 flex items-center gap-3">
          <SealStamp size={32} glyph="占" />
          <p className="text-xs leading-5 text-ink-soft">
            사주와 손금을 함께 짚는 리딩
          </p>
        </div>
        <h1 className="max-w-3xl font-serif text-[2.75rem] leading-[1.15] text-ink sm:text-6xl lg:text-[4.5rem]">
          손에 새겨진 결,
          <br />
          사주에 적힌 글자
        </h1>
        <p className="mt-5 max-w-xl leading-8 text-ink-soft">
          태어난 시로 사주 네 기둥을 세우고, 손에 있는 선을 하나씩 직접 짚어 더합니다. 사주만으로 뭉뚱그리지 않고
          손의 결까지 같이 본 만큼, 풀이는 한 사람 한 사람 다르게 나옵니다.
        </p>
      </div>
    </section>
  )
}

export default HeroSection
