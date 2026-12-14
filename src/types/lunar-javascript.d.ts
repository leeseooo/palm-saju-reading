// lunar-javascript (6tail) ships no TypeScript types.
// This is a minimal ambient declaration covering only the surface this
// project actually calls (Solar -> Lunar -> EightChar). See
// node_modules/lunar-javascript/lunar.js for the full (untyped) API.
declare module 'lunar-javascript' {
  export interface LunarDaYun {
    getIndex(): number
    getStartYear(): number
    getEndYear(): number
    getStartAge(): number
    getEndAge(): number
    /** "" for index 0 (the pre-대운 period), "甲子" style ganzhi otherwise. */
    getGanZhi(): string
  }

  export interface LunarYun {
    isForward(): boolean
    getStartSolar(): SolarInstance
    /** n defaults to 10; index 0 is the pre-대운 period, 1..n-1 are the real decades. */
    getDaYun(n?: number): LunarDaYun[]
  }

  export interface LunarEightChar {
    getYear(): string
    getYearGan(): string
    getYearZhi(): string
    getYearHideGan(): string[]
    getYearDiShi(): string
    getMonth(): string
    getMonthGan(): string
    getMonthZhi(): string
    getMonthHideGan(): string[]
    getMonthDiShi(): string
    getDay(): string
    getDayGan(): string
    getDayZhi(): string
    getDayHideGan(): string[]
    getDayDiShi(): string
    getTime(): string
    getTimeGan(): string
    getTimeZhi(): string
    getTimeHideGan(): string[]
    getTimeDiShi(): string
    /** gender: 1 남성, 0 여성. sect defaults to 1. */
    getYun(gender: number, sect?: number): LunarYun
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
