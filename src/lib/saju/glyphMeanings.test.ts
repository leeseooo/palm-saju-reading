import { describe, expect, it } from 'vitest'
import { BRANCH_MEANINGS, STEM_MEANINGS, glyphMeaning } from './glyphMeanings'

describe('glyphMeanings', () => {
  it('천간 10개, 지지 12개 전부를 갖추고 있다', () => {
    expect(Object.keys(STEM_MEANINGS)).toHaveLength(10)
    expect(Object.keys(BRANCH_MEANINGS)).toHaveLength(12)
  })

  it('glyphMeaning은 천간/지지 어느 쪽이든 찾아준다', () => {
    expect(glyphMeaning('庚')?.summary).toContain('경금')
    expect(glyphMeaning('午')?.element).toBe('화')
  })

  it('알 수 없는 글자는 null을 돌려준다', () => {
    expect(glyphMeaning('가')).toBeNull()
  })

  it('모든 풀이에 가운뎃점이나 줄표를 쓰지 않는다', () => {
    const all = [...Object.values(STEM_MEANINGS), ...Object.values(BRANCH_MEANINGS)]
    all.forEach((entry) => {
      expect(entry.summary).not.toMatch(/[·—–]/)
    })
  })
})
