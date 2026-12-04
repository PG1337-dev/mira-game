import { WorldThemeId } from '../types/game.types'

export interface WorldThemePalette {
  id: WorldThemeId
  name: string
  emoji: string
  bgGradient: string
  headerBg: string
  boardBorder: string
  boardGlow: string
  wallBg: string
  wallRim: string
  pathBg: string
  pathDot: string
  gridLine: string
  accentPrimary: string
  accentSecondary: string
  letterBg: string
  letterText: string
  finishColor: string
  trailColor: string
  particleColors: string[]
}

export const WORLD_THEMES: Record<WorldThemeId, WorldThemePalette> = {
  'neon-space': {
    id: 'neon-space',
    name: 'Звёздный космос',
    emoji: '🌌',
    bgGradient: 'radial-gradient(circle at 20% 15%, #19224a 0%, #0b1024 55%, #050712 100%)',
    headerBg: 'rgba(13, 18, 40, 0.85)',
    boardBorder: '#38bdf8',
    boardGlow: 'rgba(56, 189, 248, 0.35)',
    wallBg: '#0a0f24',
    wallRim: '#38bdf8',
    pathBg: '#2b3c75',
    pathDot: 'rgba(186, 230, 253, 0.22)',
    gridLine: 'rgba(148, 163, 184, 0.1)',
    accentPrimary: '#38bdf8',
    accentSecondary: '#f472b6',
    letterBg: 'rgba(10, 15, 36, 0.82)',
    letterText: '#fde047',
    finishColor: '#38bdf8',
    trailColor: 'rgba(56, 189, 248, 0.35)',
    particleColors: ['#38bdf8', '#f472b6', '#fde047', '#34d399'],
  },
  'magic-forest': {
    id: 'magic-forest',
    name: 'Волшебный лес',
    emoji: '🌲',
    bgGradient: 'radial-gradient(circle at 20% 15%, #12382b 0%, #081c16 55%, #040e0b 100%)',
    headerBg: 'rgba(9, 29, 22, 0.86)',
    boardBorder: '#34d399',
    boardGlow: 'rgba(52, 211, 153, 0.35)',
    wallBg: '#071b14',
    wallRim: '#34d399',
    pathBg: '#255c49',
    pathDot: 'rgba(167, 243, 208, 0.24)',
    gridLine: 'rgba(167, 243, 208, 0.1)',
    accentPrimary: '#34d399',
    accentSecondary: '#fbbf24',
    letterBg: 'rgba(7, 27, 20, 0.84)',
    letterText: '#fde047',
    finishColor: '#fbbf24',
    trailColor: 'rgba(251, 191, 36, 0.32)',
    particleColors: ['#34d399', '#fbbf24', '#a7f3d0', '#f472b6'],
  },
  'candy-castle': {
    id: 'candy-castle',
    name: 'Розовый замок',
    emoji: '🏰',
    bgGradient: 'radial-gradient(circle at 20% 15%, #3d184f 0%, #1d0c29 55%, #0e0514 100%)',
    headerBg: 'rgba(30, 12, 42, 0.86)',
    boardBorder: '#f472b6',
    boardGlow: 'rgba(244, 114, 182, 0.4)',
    wallBg: '#1c0929',
    wallRim: '#f472b6',
    pathBg: '#532b73',
    pathDot: 'rgba(251, 207, 232, 0.25)',
    gridLine: 'rgba(251, 207, 232, 0.1)',
    accentPrimary: '#f472b6',
    accentSecondary: '#67e8f9',
    letterBg: 'rgba(28, 9, 41, 0.84)',
    letterText: '#fde047',
    finishColor: '#67e8f9',
    trailColor: 'rgba(244, 114, 182, 0.35)',
    particleColors: ['#f472b6', '#67e8f9', '#fde047', '#c084fc'],
  },
  'ice-palace': {
    id: 'ice-palace',
    name: 'Ледяной дворец',
    emoji: '❄️',
    bgGradient: 'radial-gradient(circle at 20% 15%, #153759 0%, #091b2e 55%, #040d17 100%)',
    headerBg: 'rgba(9, 26, 46, 0.86)',
    boardBorder: '#7dd3fc',
    boardGlow: 'rgba(125, 211, 252, 0.4)',
    wallBg: '#061526',
    wallRim: '#7dd3fc',
    pathBg: '#23537d',
    pathDot: 'rgba(224, 242, 254, 0.26)',
    gridLine: 'rgba(186, 230, 253, 0.12)',
    accentPrimary: '#7dd3fc',
    accentSecondary: '#c084fc',
    letterBg: 'rgba(6, 21, 38, 0.84)',
    letterText: '#fde047',
    finishColor: '#e0f2fe',
    trailColor: 'rgba(125, 211, 252, 0.36)',
    particleColors: ['#7dd3fc', '#e0f2fe', '#c084fc', '#fde047'],
  },
}
