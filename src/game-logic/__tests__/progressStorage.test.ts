import { describe, it, expect } from 'vitest'
import {
  DEFAULT_PROGRESS,
  HERO_SKINS,
  isSkinUnlocked,
  recordLevelStars,
} from '../progressStorage'

describe('progressStorage', () => {
  it('unlocks skins based on required star thresholds', () => {
    expect(isSkinUnlocked('anime', 0)).toBe(true)
    expect(isSkinUnlocked('cat', 2)).toBe(false)
    expect(isSkinUnlocked('cat', 3)).toBe(true)
    expect(isSkinUnlocked('princess', 6)).toBe(true)
    expect(isSkinUnlocked('fairy', 10)).toBe(true)
    expect(isSkinUnlocked('astronaut', 15)).toBe(true)
    expect(HERO_SKINS).toHaveLength(5)
  })

  it('records best stars per mode/level and only adds positive deltas to totalStars', () => {
    let progress = { ...DEFAULT_PROGRESS }
    progress = recordLevelStars(progress, 'math', 1, 2)
    expect(progress.totalStars).toBe(2)
    expect(progress.bestStarsByKey['math-1']).toBe(2)

    // Replaying and getting fewer stars does not reduce total
    progress = recordLevelStars(progress, 'math', 1, 1)
    expect(progress.totalStars).toBe(2)
    expect(progress.bestStarsByKey['math-1']).toBe(2)

    // Improving from 2 to 3 stars adds +1 delta
    progress = recordLevelStars(progress, 'math', 1, 3)
    expect(progress.totalStars).toBe(3)
    expect(progress.bestStarsByKey['math-1']).toBe(3)

    // Different mode adds separately
    progress = recordLevelStars(progress, 'german', 1, 3)
    expect(progress.totalStars).toBe(6)
  })
})
