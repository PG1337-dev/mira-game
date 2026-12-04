import { WorldThemeId } from '../types/game.types'

export interface WorldThemePalette {
  id: WorldThemeId
  name: string
  emoji: string
  bgGradient: string
  boardBorder: string
  boardGlow: string
  wallBg: string
  wallBorder: string
  pathBg: string
  gridLine: string
  accentPrimary: string
  accentSecondary: string
  finishColor: string
  trailColor: string
  particleColors: string[]
}

export const WORLD_THEMES: Record<WorldThemeId, WorldThemePalette> = {
  'neon-space': {
    id: 'neon-space',
    name: 'Неоновый космос',
    emoji: '🌌',
    bgGradient: 'radial-gradient(circle at 20% 20%, #1d1b4b 0%, #0d0d24 55%, #060612 100%)',
    boardBorder: '#ff00ff',
    boardGlow: 'rgba(255, 0, 255, 0.45)',
    wallBg: 'linear-gradient(145deg, #252550, #141432)',
    wallBorder: 'rgba(0, 240, 255, 0.28)',
    pathBg: '#121a35',
    gridLine: 'rgba(0, 240, 255, 0.08)',
    accentPrimary: '#00f0ff',
    accentSecondary: '#ff00ff',
    finishColor: '#00f0ff',
    trailColor: 'rgba(0, 240, 255, 0.25)',
    particleColors: ['#00f0ff', '#ff00ff', '#ffd700', '#00ff88'],
  },
  'magic-forest': {
    id: 'magic-forest',
    name: 'Волшебный лес',
    emoji: '🌲',
    bgGradient: 'radial-gradient(circle at 20% 20%, #103b2c 0%, #082019 55%, #04100c 100%)',
    boardBorder: '#34d399',
    boardGlow: 'rgba(52, 211, 153, 0.45)',
    wallBg: 'linear-gradient(145deg, #1b4d3e, #0e2e24)',
    wallBorder: 'rgba(52, 211, 153, 0.35)',
    pathBg: '#102820',
    gridLine: 'rgba(52, 211, 153, 0.09)',
    accentPrimary: '#34d399',
    accentSecondary: '#fbbf24',
    finishColor: '#fbbf24',
    trailColor: 'rgba(251, 191, 36, 0.26)',
    particleColors: ['#34d399', '#fbbf24', '#a7f3d0', '#f472b6'],
  },
  'candy-castle': {
    id: 'candy-castle',
    name: 'Конфетный замок',
    emoji: '🍭',
    bgGradient: 'radial-gradient(circle at 20% 20%, #4a1942 0%, #2a1030 55%, #16081a 100%)',
    boardBorder: '#ff69b4',
    boardGlow: 'rgba(255, 105, 180, 0.5)',
    wallBg: 'linear-gradient(145deg, #632459, #3b1336)',
    wallBorder: 'rgba(255, 182, 217, 0.35)',
    pathBg: '#2b1230',
    gridLine: 'rgba(255, 105, 180, 0.1)',
    accentPrimary: '#ff69b4',
    accentSecondary: '#67e8f9',
    finishColor: '#67e8f9',
    trailColor: 'rgba(255, 105, 180, 0.28)',
    particleColors: ['#ff69b4', '#67e8f9', '#fde047', '#c084fc'],
  },
  'ice-palace': {
    id: 'ice-palace',
    name: 'Ледяной дворец',
    emoji: '❄️',
    bgGradient: 'radial-gradient(circle at 20% 20%, #123456 0%, #0b1e36 55%, #050e1c 100%)',
    boardBorder: '#7dd3fc',
    boardGlow: 'rgba(125, 211, 252, 0.5)',
    wallBg: 'linear-gradient(145deg, #1d4e78, #102c47)',
    wallBorder: 'rgba(186, 230, 253, 0.4)',
    pathBg: '#0d2238',
    gridLine: 'rgba(125, 211, 252, 0.1)',
    accentPrimary: '#7dd3fc',
    accentSecondary: '#c084fc',
    finishColor: '#e0f2fe',
    trailColor: 'rgba(125, 211, 252, 0.28)',
    particleColors: ['#7dd3fc', '#e0f2fe', '#c084fc', '#38bdf8'],
  },
}
