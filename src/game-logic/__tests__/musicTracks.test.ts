import { describe, it, expect } from 'vitest'
import { LEVEL_TRACKS, getLevelTrack } from '../musicTracks'

describe('musicTracks', () => {
  it('defines 10 distinct multi-voice tracks with unique titles and melodies', () => {
    const titles = new Set<string>()
    const signatures = new Set<string>()

    for (let level = 1; level <= 10; level++) {
      const track = getLevelTrack(level)
      expect(track.level).toBe(level)
      expect(track.bpm).toBeGreaterThanOrEqual(100)
      expect(track.bpm).toBeLessThanOrEqual(165)
      expect(track.lead.length).toBe(32)
      expect(track.bass.length).toBe(32)
      expect(track.sparkle.length).toBe(32)
      expect(track.lead.some(n => n > 0)).toBe(true)
      expect(track.bass.some(n => n > 0)).toBe(true)

      titles.add(track.title)
      signatures.add(track.lead.join(','))
    }

    expect(Object.keys(LEVEL_TRACKS)).toHaveLength(10)
    expect(titles.size).toBe(10)
    expect(signatures.size).toBe(10)
  })

  it('falls back to level 1 track for invalid level numbers', () => {
    expect(getLevelTrack(99).level).toBe(1)
  })
})
