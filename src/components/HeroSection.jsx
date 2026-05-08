function HeroSection() {
  return (
    <section className="relative mx-auto flex min-h-[86svh] max-w-6xl flex-col justify-center px-5 py-14 md:px-8 lg:px-10">
      <div className="absolute right-8 top-8 hidden h-28 w-28 rounded-full border border-gold/30 md:block" />
      <div className="absolute right-20 top-20 hidden h-12 w-12 rounded-full border border-ink/10 md:block" />
      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.34em] text-gold">
        Palmistry x Saju Report
      </p>
      <h1 className="max-w-4xl font-serif text-5xl leading-[1.08] text-ink sm:text-6xl lg:text-7xl">
        손금 사주 리딩
      </h1>
      <p className="mt-1 font-serif text-2xl text-brown">
        운의 흐름 · 기질 · 인생의 방향
      </p>
      <p className="mt-2 max-w-2xl leading-8 text-ink-soft">
        손의 선이 드러내는 현재의 결을 사주 명리학의 기운 언어로 풀어낸 고급 리포트입니다. 타고난 기질, 선택의 방향, 운의 흐름을 한 화면에서 차분히 읽습니다.
      </p>
    </section>
  )
}

export default HeroSection
