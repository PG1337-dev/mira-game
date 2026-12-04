import { LevelConfig } from '../types/game.types'

/**
 * Configuration for each game level
 * Level 1: No enemies, small maze
 * Level 2+: Introduces dragon enemies, safe rooms, and unicorn
 * World themes rotate every 2-3 levels for visual variety!
 */

export const LEVEL_CONFIGS: LevelConfig[] = [
  // Level 1: Tutorial - No enemies
  {
    level: 1,
    mazeSize: 15,
    enemyCount: 0,
    safeRoomCount: 0,
    enemySpeed: 0,
    worldTheme: 'neon-space',
  },
  // Level 2: First dragon appears!
  {
    level: 2,
    mazeSize: 15,
    enemyCount: 1,
    safeRoomCount: 3,
    enemySpeed: 800,
    worldTheme: 'neon-space',
  },
  // Level 3: Magic Forest begins!
  {
    level: 3,
    mazeSize: 17,
    enemyCount: 1,
    safeRoomCount: 3,
    enemySpeed: 700,
    worldTheme: 'magic-forest',
  },
  // Level 4: Bigger maze
  {
    level: 4,
    mazeSize: 19,
    enemyCount: 1,
    safeRoomCount: 4,
    enemySpeed: 650,
    worldTheme: 'magic-forest',
  },
  // Level 5: Two dragons!
  {
    level: 5,
    mazeSize: 19,
    enemyCount: 2,
    safeRoomCount: 5,
    enemySpeed: 700,
    worldTheme: 'magic-forest',
  },
  // Level 6: Candy Castle!
  {
    level: 6,
    mazeSize: 21,
    enemyCount: 2,
    safeRoomCount: 5,
    enemySpeed: 550,
    worldTheme: 'candy-castle',
  },
  // Level 7: Big maze
  {
    level: 7,
    mazeSize: 21,
    enemyCount: 2,
    safeRoomCount: 6,
    enemySpeed: 520,
    worldTheme: 'candy-castle',
  },
  // Level 8: Three dragons!
  {
    level: 8,
    mazeSize: 23,
    enemyCount: 3,
    safeRoomCount: 7,
    enemySpeed: 600,
    worldTheme: 'candy-castle',
  },
  // Level 9: Ice Palace!
  {
    level: 9,
    mazeSize: 23,
    enemyCount: 3,
    safeRoomCount: 8,
    enemySpeed: 450,
    worldTheme: 'ice-palace',
  },
  // Level 10: Final challenge!
  {
    level: 10,
    mazeSize: 25,
    enemyCount: 4,
    safeRoomCount: 10,
    enemySpeed: 420,
    worldTheme: 'ice-palace',
  },
]

export function getLevelConfig(level: number): LevelConfig {
  const config = LEVEL_CONFIGS.find(c => c.level === level)
  if (!config) {
    return LEVEL_CONFIGS[0]
  }
  return config
}

export const MAX_LEVEL = LEVEL_CONFIGS.length
