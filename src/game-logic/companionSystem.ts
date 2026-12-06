import { CompanionConfig, Direction, Enemy, Position } from '../types/game.types'

export const DRAGON_FREEZE_DURATION_MS = 6000 // 6 seconds freeze

/**
 * Evolving Human Protector Companion (anime style matching Hero).
 * Grows in size and unlocks new powers every 2 levels across 5 tiers!
 */
export const LEVEL_COMPANIONS: CompanionConfig[] = [
  // Tier 1 (Levels 1-2): Small Apprentice Squire — melee freeze + blocks fire
  {
    level: 1,
    tier: 1,
    id: 'apprentice-1',
    name: 'Малыш-оруженосец',
    emoji: '🛡️',
    scale: 0.72,
    accentColor: '#38bdf8',
    catchphrase: 'Замри! ❄️',
    canShootIce: false,
    canShootFire: false,
    shootIntervalMs: 0,
    reflectsIce: false,
    abilitySummary: '❄️ Морозит вблизи',
  },
  {
    level: 2,
    tier: 1,
    id: 'apprentice-2',
    name: 'Храбрый оруженосец',
    emoji: '🛡️',
    scale: 0.76,
    accentColor: '#38bdf8',
    catchphrase: 'Не пройдёшь! ❄️',
    canShootIce: false,
    canShootFire: false,
    shootIntervalMs: 0,
    reflectsIce: false,
    abilitySummary: '❄️ Морозит вблизи',
  },

  // Tier 2 (Levels 3-4): Frost Mage — grows taller + shoots ICE bolts!
  {
    level: 3,
    tier: 2,
    id: 'frost-mage-3',
    name: 'Ледяной маг',
    emoji: '❄️',
    scale: 0.84,
    accentColor: '#7dd3fc',
    catchphrase: 'Ледяной заряд! ❄️',
    canShootIce: true,
    canShootFire: false,
    shootIntervalMs: 2400,
    reflectsIce: false,
    abilitySummary: '❄️ Стреляет льдом',
  },
  {
    level: 4,
    tier: 2,
    id: 'frost-mage-4',
    name: 'Мастер мороза',
    emoji: '❄️',
    scale: 0.88,
    accentColor: '#7dd3fc',
    catchphrase: 'Снежная буря! 🧊',
    canShootIce: true,
    canShootFire: false,
    shootIntervalMs: 2200,
    reflectsIce: false,
    abilitySummary: '❄️ Стреляет льдом',
  },

  // Tier 3 (Levels 5-6): Flame Knight — taller + shoots FIREBALLS that banish monsters!
  {
    level: 5,
    tier: 3,
    id: 'flame-knight-5',
    name: 'Огненный рыцарь',
    emoji: '🔥',
    scale: 0.93,
    accentColor: '#fb923c',
    catchphrase: 'Огненный удар! 🔥',
    canShootIce: false,
    canShootFire: true,
    shootIntervalMs: 2200,
    reflectsIce: false,
    abilitySummary: '🔥 Пуляет огнём',
  },
  {
    level: 6,
    tier: 3,
    id: 'flame-knight-6',
    name: 'Рыцарь пламени',
    emoji: '🔥',
    scale: 0.96,
    accentColor: '#f97316',
    catchphrase: 'Вперёд, огонь! 🔥',
    canShootIce: false,
    canShootFire: true,
    shootIntervalMs: 2000,
    reflectsIce: false,
    abilitySummary: '🔥 Пуляет огнём',
  },

  // Tier 4 (Levels 7-8): Star Archmage — full height + dual FIRE & ICE shots!
  {
    level: 7,
    tier: 4,
    id: 'star-mage-7',
    name: 'Звёздный маг',
    emoji: '🌟',
    scale: 1.0,
    accentColor: '#c084fc',
    catchphrase: 'Огонь и лёд! ✨',
    canShootIce: true,
    canShootFire: true,
    shootIntervalMs: 1850,
    reflectsIce: false,
    abilitySummary: '🔥+❄️ Огонь и лёд',
  },
  {
    level: 8,
    tier: 4,
    id: 'star-mage-8',
    name: 'Архимаг стихий',
    emoji: '🌟',
    scale: 1.02,
    accentColor: '#e879f9',
    catchphrase: 'Двойная магия! ✨',
    canShootIce: true,
    canShootFire: true,
    shootIntervalMs: 1700,
    reflectsIce: false,
    abilitySummary: '🔥+❄️ Огонь и лёд',
  },

  // Tier 5 (Levels 9-10): Legendary Winged Guardian — tallest + fast fire/ice + reflects enemy ice!
  {
    level: 9,
    tier: 5,
    id: 'legend-guardian-9',
    name: 'Крылатый страж',
    emoji: '👑',
    scale: 1.06,
    accentColor: '#fde047',
    catchphrase: 'Сила света! 👑',
    canShootIce: true,
    canShootFire: true,
    shootIntervalMs: 1550,
    reflectsIce: true,
    abilitySummary: '👑 🔥+❄️ + Отражает лёд',
  },
  {
    level: 10,
    tier: 5,
    id: 'legend-guardian-10',
    name: 'Легендарный герой',
    emoji: '👑',
    scale: 1.08,
    accentColor: '#fde047',
    catchphrase: 'Супер-защита! ✨',
    canShootIce: true,
    canShootFire: true,
    shootIntervalMs: 1400,
    reflectsIce: true,
    abilitySummary: '👑 🔥+❄️ + Отражает лёд',
  },
]

export function getCompanionForLevel(level: number): CompanionConfig {
  return (
    LEVEL_COMPANIONS.find(c => c.level === level) ||
    LEVEL_COMPANIONS[Math.min(LEVEL_COMPANIONS.length - 1, Math.max(0, level - 1))] ||
    LEVEL_COMPANIONS[0]
  )
}

const DIRECTION_DELTAS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
}

function isOpenCell(x: number, y: number, maze: number[][]): boolean {
  return y >= 0 && y < maze.length && x >= 0 && x < maze[0].length && maze[y][x] === 0
}

/**
 * Places the human protector directly in front of the hero when open,
 * or on the nearest open adjacent cell.
 */
export function computeCompanionPosition(
  heroPosition: Position,
  heroDirection: Direction,
  maze: number[][]
): Position {
  const forward = DIRECTION_DELTAS[heroDirection]
  const frontX = heroPosition.x + forward.dx
  const frontY = heroPosition.y + forward.dy

  if (isOpenCell(frontX, frontY, maze)) {
    return { x: frontX, y: frontY }
  }

  const fallbackOrder: Direction[] =
    heroDirection === 'up' || heroDirection === 'down'
      ? ['right', 'left', heroDirection === 'up' ? 'down' : 'up']
      : ['down', 'up', heroDirection === 'left' ? 'right' : 'left']

  for (const dir of fallbackOrder) {
    const d = DIRECTION_DELTAS[dir]
    const cx = heroPosition.x + d.dx
    const cy = heroPosition.y + d.dy
    if (isOpenCell(cx, cy, maze)) {
      return { x: cx, y: cy }
    }
  }

  return { ...heroPosition }
}

export function isEnemyFrozen(enemy: Enemy, nowMs: number): boolean {
  return typeof enemy.frozenUntil === 'number' && enemy.frozenUntil > nowMs
}

export function applyCompanionFreeze(
  companionPos: Position,
  enemies: Enemy[],
  nowMs: number,
  freezeDurationMs: number = DRAGON_FREEZE_DURATION_MS
): { updatedEnemies: Enemy[]; newlyFrozen: Enemy[] } {
  const newlyFrozen: Enemy[] = []

  const updatedEnemies = enemies.map(enemy => {
    const dist = Math.abs(enemy.x - companionPos.x) + Math.abs(enemy.y - companionPos.y)
    if (dist <= 1 && !isEnemyFrozen(enemy, nowMs)) {
      const frozenEnemy: Enemy = {
        ...enemy,
        frozenUntil: nowMs + freezeDurationMs,
      }
      newlyFrozen.push(frozenEnemy)
      return frozenEnemy
    }
    return enemy
  })

  return { updatedEnemies, newlyFrozen }
}
