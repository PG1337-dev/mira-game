import { CompanionConfig, Direction, Enemy, Position } from '../types/game.types'

export const DRAGON_FREEZE_DURATION_MS = 6000 // 6 seconds freeze

export const LEVEL_COMPANIONS: CompanionConfig[] = [
  { level: 1, id: 'ninja-cat', name: 'Кот-ниндзя', emoji: '🐱', accentColor: '#f472b6', catchphrase: 'Мяу-стоп! ❄️' },
  { level: 2, id: 'sparkle-unicorn', name: 'Единорожка', emoji: '🦄', accentColor: '#c084fc', catchphrase: 'Магия льда! ✨' },
  { level: 3, id: 'kungfu-panda', name: 'Панда-защитник', emoji: '🐼', accentColor: '#34d399', catchphrase: 'Бамбук-блок! ❄️' },
  { level: 4, id: 'magic-fox', name: 'Хитрый лисёнок', emoji: '🦊', accentColor: '#fb923c', catchphrase: 'Замри, дракон! ❄️' },
  { level: 5, id: 'wizard-owl', name: 'Сова-волшебница', emoji: '🦉', accentColor: '#38bdf8', catchphrase: 'Ух-мороз! ❄️' },
  { level: 6, id: 'frost-penguin', name: 'Пингвин-ледышка', emoji: '🐧', accentColor: '#7dd3fc', catchphrase: 'Ледяной привет! 🧊' },
  { level: 7, id: 'knight-frog', name: 'Лягушка-рыцарь', emoji: '🐸', accentColor: '#4ade80', catchphrase: 'Ква-заморозка! ❄️' },
  { level: 8, id: 'astro-bunny', name: 'Космо-кролик', emoji: '🐰', accentColor: '#e879f9', catchphrase: 'Прыг-лёд! 🧊' },
  { level: 9, id: 'mini-dino', name: 'Добрый динозаврик', emoji: '🦖', accentColor: '#a3e635', catchphrase: 'Ррр-стоп! ❄️' },
  { level: 10, id: 'baby-dragon', name: 'Золотой дракончик', emoji: '🐲', accentColor: '#fde047', catchphrase: 'Супер-щит! ✨' },
]

export function getCompanionForLevel(level: number): CompanionConfig {
  return LEVEL_COMPANIONS.find(c => c.level === level) || LEVEL_COMPANIONS[(level - 1) % LEVEL_COMPANIONS.length] || LEVEL_COMPANIONS[0]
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
 * Computes the ideal position for the protector companion:
 * 1. Directly IN FRONT of the hero based on hero's facing direction (if open).
 * 2. Otherwise, picks the first open adjacent cell (sideways first, then behind).
 * 3. Falls back to the hero's cell if completely boxed in.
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

  // Try perpendicular cells first, then behind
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

/**
 * Checks if the companion is on or right next to any unfrozen dragon (Manhattan distance <= 1),
 * and freezes those dragons for DRAGON_FREEZE_DURATION_MS!
 */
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
