// lunar-javascript (6tail) ships no TypeScript types.
// This is a minimal ambient declaration covering only the surface this
// project actually calls (Solar -> Lunar -> EightChar). See
// node_modules/lunar-javascript/lunar.js for the full (untyped) API.
declare module 'lunar-javascript' {
  export interface LunarEightChar {
    getYear(): string
    getYearGan(): string
    getYearZhi(): string
    getYearHideGan(): string[]
    getMonth(): string
    getMonthGan(): string
    getMonthZhi(): string
    getMonthHideGan(): string[]
    getDay(): string
    getDayGan(): string
    getDayZhi(): string
    getDayHideGan(): string[]
    getTime(): string
    getTimeGan(): string
    getTimeZhi(): string
    getTimeHideGan(): string[]
    setSect(sect: number): void
    toString(): string
  }

  export interface LunarInstance {
    getYear(): number
    getMonth(): number
    getDay(): number
    isLeap(): boolean
    getEightChar(): LunarEightChar
    getSolar(): SolarInstance
    toString(): string
  }

  export interface SolarInstance {
    getYear(): number
    getMonth(): number
    getDay(): number
    getHour(): number
    getMinute(): number
    getSecond(): number
    getLunar(): LunarInstance
    toYmd(): string
    toYmdHms(): string
  }

  export const Solar: {
    fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number,
    ): SolarInstance
  }

  export const Lunar: {
    fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number,
    ): LunarInstance
  }
}
