import { describe, expect, it } from 'vitest'
import { EARTHLY_BRANCHES_HANJA, HEAVENLY_STEMS_HANJA } from '../saju/ganzhi'
import { allIljuContents, getIljuType } from './iljuTypes'

/** 표준 60갑자 순서(갑자 -> 계해)를 천간/지지 조견표에서 그대로 생성한다. */
function standardSixtyJiazi(): string[] {
  const list: string[] = []
  for (let i = 0; i < 60; i += 1) {
    list.push(`${HEAVENLY_STEMS_HANJA[i % 10]}${EARTHLY_BRANCHES_HANJA[i % 12]}`)
  }
  return list
}

describe('일주 60개 콘텐츠', () => {
  const contents = allIljuContents()
  const expectedHanja = standardSixtyJiazi()

  it('정확히 60개가 있다', () => {
    expect(contents).toHaveLength(60)
  })

  it('표준 60갑자 순서와 정확히 일치한다', () => {
    expect(contents.map((content) => content.hanja)).toEqual(expectedHanja)
  })

  it('타입 이름이 60개 모두 서로 다르다', () => {
    const names = contents.map((content) => content.typeName)
    expect(new Set(names).size).toBe(60)
  })

  it.each(expectedHanja)('%s 일주는 필수 필드를 모두 갖춘다', (hanja) => {
    const iljuType = getIljuType(hanja)

    expect(iljuType.hanja).toBe(hanja)
    expect(iljuType.koreanReading.endsWith('일주')).toBe(true)
    expect(iljuType.typeName.length).toBeGreaterThan(0)
    expect(iljuType.essence.length).toBeGreaterThan(0)
    expect(iljuType.keywords).toHaveLength(3)
    iljuType.keywords.forEach((keyword) => expect(keyword.length).toBeGreaterThan(0))

    expect(iljuType.relatable.length).toBeGreaterThanOrEqual(3)
    expect(iljuType.relatable.length).toBeLessThanOrEqual(4)
    iljuType.relatable.forEach((sentence) => expect(sentence.length).toBeGreaterThan(5))

    expect(iljuType.strengthLine.length).toBeGreaterThan(0)
    expect(iljuType.weaknessLine.length).toBeGreaterThan(0)

    expect(iljuType.compatibility.goodText).toContain('합')
    expect(iljuType.compatibility.clashText).toContain('충')
  })

  it('알 수 없는 일주는 에러를 던진다', () => {
    expect(() => getIljuType('甲甲')).toThrow()
  })

  it('무오일주는 주어진 예시와 일치한다', () => {
    const musil = getIljuType('戊午')
    expect(musil.koreanReading).toBe('무오일주')
    expect(musil.typeName).toBe('한낮의 큰 산')
  })

  it('어떤 한국어 문구에도 가운뎃점이나 줄표를 쓰지 않는다', () => {
    contents.forEach((content) => {
      const allText = [content.typeName, content.essence, ...content.relatable, content.strengthLine, content.weaknessLine].join(
        '\n',
      )
      expect(allText).not.toMatch(/[·—–]/)
    })
  })
})
