import { useState } from 'react'
import type { FormEvent } from 'react'
import type { CalendarType, Gender, SajuInput } from '../types'
import Card from './Card'
import SectionHeader from './SectionHeader'

interface SajuInputFormProps {
  initialValue?: Partial<SajuInput>
  error?: string
  onSubmit: (input: SajuInput) => void
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - 1920 + 1 }, (_, index) => currentYear - index)
const months = Array.from({ length: 12 }, (_, index) => index + 1)
const days = Array.from({ length: 30 }, (_, index) => index + 1)
const hours = Array.from({ length: 24 }, (_, index) => index)

function selectClassName() {
  return 'min-h-11 w-full rounded-xl border border-ink/15 bg-ivory px-3 py-2 text-sm text-ink outline-none transition focus:border-gold'
}

function SajuInputForm({ initialValue, error, onSubmit }: SajuInputFormProps) {
  const [year, setYear] = useState(initialValue?.year ?? currentYear - 28)
  const [month, setMonth] = useState(initialValue?.month ?? 1)
  const [day, setDay] = useState(initialValue?.day ?? 1)
  const [calendarType, setCalendarType] = useState<CalendarType>(initialValue?.calendarType ?? 'solar')
  const [isLeapMonth, setIsLeapMonth] = useState(initialValue?.isLeapMonth ?? false)
  const [timeUnknown, setTimeUnknown] = useState(initialValue?.hour === null)
  const [hour, setHour] = useState(initialValue?.hour ?? 12)
  const [minute, setMinute] = useState(initialValue?.minute ?? 0)
  const [gender, setGender] = useState<Gender>(initialValue?.gender ?? 'female')
  const [applySolarTimeCorrection, setApplySolarTimeCorrection] = useState(
    initialValue?.applySolarTimeCorrection ?? false,
  )
  const [name, setName] = useState(initialValue?.name ?? '')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmedName = name.trim()
    onSubmit({
      year,
      month,
      day,
      isLeapMonth: calendarType === 'lunar' && isLeapMonth,
      calendarType,
      hour: timeUnknown ? null : hour,
      minute: timeUnknown ? 0 : minute,
      gender,
      applySolarTimeCorrection,
      ...(trimmedName ? { name: trimmedName } : {}),
    })
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 md:px-8 lg:px-10">
      <SectionHeader
        eyebrow="四柱"
        title="태어난 날짜와 시간을 입력해 주세요"
        description="년주, 월주, 일주, 시주, 사주 네 기둥을 직접 계산합니다. 입력한 정보는 기기 밖으로 나가지 않습니다."
      />
      <Card>
        <form className="grid gap-6" onSubmit={handleSubmit}>
          <label className="grid gap-1 text-sm text-ink-soft">
            이름/호칭(선택)
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="비워두면 감정서에 귀하로 표시합니다"
              className="min-h-11 w-full rounded-xl border border-ink/15 bg-ivory px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
            />
          </label>

          <div className="grid gap-2">
            <span className="text-sm font-semibold text-ink">달력 기준</span>
            <div className="flex gap-2">
              <button
                type="button"
                className={`min-h-11 flex-1 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97] ${
                  calendarType === 'solar' ? 'border-gold bg-black text-ivory' : 'border-ink/15 bg-ivory text-ink'
                }`}
                onClick={() => setCalendarType('solar')}
              >
                양력
              </button>
              <button
                type="button"
                className={`min-h-11 flex-1 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97] ${
                  calendarType === 'lunar' ? 'border-gold bg-black text-ivory' : 'border-ink/15 bg-ivory text-ink'
                }`}
                onClick={() => setCalendarType('lunar')}
              >
                음력
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="grid gap-1 text-sm text-ink-soft">
              년
              <select className={selectClassName()} value={year} onChange={(event) => setYear(Number(event.target.value))}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-ink-soft">
              월
              <select className={selectClassName()} value={month} onChange={(event) => setMonth(Number(event.target.value))}>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-ink-soft">
              일
              <select className={selectClassName()} value={day} onChange={(event) => setDay(Number(event.target.value))}>
                {days.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {calendarType === 'lunar' ? (
            <label className="flex min-h-11 items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" checked={isLeapMonth} onChange={(event) => setIsLeapMonth(event.target.checked)} />
              윤달(閏月)입니다
            </label>
          ) : null}

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">태어난 시간</span>
              <label className="flex min-h-11 items-center gap-2 text-xs text-ink-soft">
                <input type="checkbox" checked={timeUnknown} onChange={(event) => setTimeUnknown(event.target.checked)} />
                모름
              </label>
            </div>
            {!timeUnknown ? (
              <div className="grid grid-cols-2 gap-3">
                <select className={selectClassName()} value={hour} onChange={(event) => setHour(Number(event.target.value))}>
                  {hours.map((h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}시
                    </option>
                  ))}
                </select>
                <select
                  className={selectClassName()}
                  value={minute}
                  onChange={(event) => setMinute(Number(event.target.value))}
                >
                  {[0, 10, 20, 30, 40, 50].map((m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')}분
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs leading-6 text-ink-soft">
                시간을 모르면 시주(時柱)는 계산하지 않고, 년주와 월주와 일주만으로 리딩을 구성합니다.
              </p>
            )}
          </div>

          {!timeUnknown ? (
            <label className="flex items-start gap-2 text-xs leading-5 text-ink-soft">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={applySolarTimeCorrection}
                onChange={(event) => setApplySolarTimeCorrection(event.target.checked)}
              />
              <span>
                한국 표준시(KST, 동경 135도)는 실제 태양시보다 약 30분 빠릅니다. 명리학의 시주는 시계 시간이 아니라
                태양시 기준이라, 이 보정을 켜면 입력한 시간에서 30분을 뺀 시각으로 시주를 계산합니다. 정확한 보정값은
                출생지 경도에 따라 다르며(서울 기준 약 −32분), 이 앱은 통용되는 근사치인 −30분만 제공합니다.
              </span>
            </label>
          ) : null}

          <div className="grid gap-2">
            <span className="text-sm font-semibold text-ink">성별</span>
            <div className="flex gap-2">
              <button
                type="button"
                className={`min-h-11 flex-1 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97] ${
                  gender === 'female' ? 'border-gold bg-black text-ivory' : 'border-ink/15 bg-ivory text-ink'
                }`}
                onClick={() => setGender('female')}
              >
                여성
              </button>
              <button
                type="button"
                className={`min-h-11 flex-1 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97] ${
                  gender === 'male' ? 'border-gold bg-black text-ivory' : 'border-ink/15 bg-ivory text-ink'
                }`}
                onClick={() => setGender('male')}
              >
                남성
              </button>
            </div>
          </div>

          {error ? (
            <p className="rounded-xl border border-gold/35 bg-paper/82 px-4 py-3 text-sm text-gold-dark" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-gold/50 bg-black px-6 py-3 text-sm font-semibold text-ivory transition hover:border-gold hover:bg-ink active:scale-[0.97]"
          >
            다음, 손 사진 올리기
          </button>
        </form>
      </Card>
    </section>
  )
}

export default SajuInputForm
