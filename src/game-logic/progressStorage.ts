import { HeroSkin, PlayerProgress } from '../types/game.types'

const STORAGE_KEY = 'mira-game-progress-v1'

export interface SkinOption {
  id: HeroSkin
  name: string
  emoji: string
  requiredStars: number
}

export const HERO_SKINS: SkinOption[] = [
  { id: 'anime', name: 'Мира', emoji: '🎀', requiredStars: 0 },
  { id: 'cat', name: 'Кошечка', emoji: '🐱', requiredStars: 3 },
  { id: 'princess', name: 'Принцесса', emoji: '👑', requiredStars: 6 },
  { id: 'fairy', name: 'Фея', emoji: '🧚', requiredStars: 10 },
  { id: 'astronaut', name: 'Космонавтка', emoji: '👩‍🚀', requiredStars: 15 },
]

export const DEFAULT_PROGRESS: PlayerProgress = {
  totalStars: 0,
  selectedSkin: 'anime',
  dpadSide: 'right',
  bestStarsByKey: {},
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_PROGRESS }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PROGRESS }
    const parsed = JSON.parse(raw)
    return {
      totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
      selectedSkin: HERO_SKINS.some(s => s.id === parsed.selectedSkin) ? parsed.selectedSkin : 'anime',
      dpadSide: parsed.dpadSide === 'left' ? 'left' : 'right',
      bestStarsByKey: parsed.bestStarsByKey && typeof parsed.bestStarsByKey === 'object' ? parsed.bestStarsByKey : {},
    }
  } catch {
    return { ...DEFAULT_PROGRESS }
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Ignore quota/private-mode storage errors
  }
}

export function recordLevelStars(
  progress: PlayerProgress,
  mode: string,
  level: number,
  stars: number
): PlayerProgress {
  const key = `${mode}-${level}`
  const prevBest = progress.bestStarsByKey[key] || 0
  const nextBest = Math.max(prevBest, stars)
  const delta = Math.max(0, nextBest - prevBest)

  const updated: PlayerProgress = {
    ...progress,
    totalStars: progress.totalStars + delta,
    bestStarsByKey: {
      ...progress.bestStarsByKey,
      [key]: nextBest,
    },
  }
  saveProgress(updated)
  return updated
}

export function isSkinUnlocked(skinId: HeroSkin, totalStars: number): boolean {
  const skin = HERO_SKINS.find(s => s.id === skinId)
  if (!skin) return false
  return totalStars >= skin.requiredStars
}
