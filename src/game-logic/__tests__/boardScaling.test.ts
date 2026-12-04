import { describe, it, expect } from 'vitest'
import { computeCellSize } from '../boardScaling'

describe('boardScaling', () => {
  it('fits 15x15 and 25x25 mazes cleanly on iPad landscape (1180x820)', () => {
    const size15 = computeCellSize(1180, 820, 15, true)
    expect(size15 * 15).toBeLessThanOrEqual(820 - 200)
    expect(size15).toBeGreaterThanOrEqual(30)

    const size25 = computeCellSize(1180, 820, 25, true)
    expect(size25 * 25).toBeLessThanOrEqual(820 - 200)
    expect(size25).toBeGreaterThanOrEqual(20)
  })

  it('fits mazes cleanly on iPad portrait (820x1180)', () => {
    const size15 = computeCellSize(820, 1180, 15, true)
    expect(size15 * 15).toBeLessThanOrEqual(820)
    expect(size15).toBeLessThanOrEqual(44)
  })

  it('clamps cell size between 16px and 44px', () => {
    expect(computeCellSize(2400, 1600, 15, false)).toBe(44)
    expect(computeCellSize(320, 480, 27, true)).toBe(16)
  })
})
