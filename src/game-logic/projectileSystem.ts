import { Direction, Enemy, EnemyType, Position, Projectile, ProjectileKind } from '../types/game.types'
import { isEnemyFrozen } from './companionSystem'

export const HERO_FREEZE_DURATION_MS = 3000 // 3 seconds freeze when hit by ice bolt

const DIRECTION_DELTAS: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
}

export function getEnemyProjectileKind(type: EnemyType): ProjectileKind | null {
  if (type === 'dragon') return 'fire'
  if (type === 'ice-monster') return 'ice'
  return null
}

function isOpen(x: number, y: number, maze: number[][]): boolean {
  return y >= 0 && y < maze.length && x >= 0 && x < maze[0].length && maze[y][x] === 0
}

/**
 * Spawns fire/ice projectiles from unfrozen ranged monsters (fire dragon & ice monster)
 * if the cell in front of them is an open corridor.
 */
export function spawnEnemyProjectiles(
  enemies: Enemy[],
  maze: number[][],
  nowMs: number,
  idPrefix: string = `proj-${nowMs}`
): Projectile[] {
  const spawned: Projectile[] = []

  enemies.forEach((enemy, index) => {
    if (isEnemyFrozen(enemy, nowMs)) return
    const kind = getEnemyProjectileKind(enemy.type)
    if (!kind) return

    const delta = DIRECTION_DELTAS[enemy.direction]
    const nextX = enemy.x + delta.dx
    const nextY = enemy.y + delta.dy

    if (isOpen(nextX, nextY, maze)) {
      spawned.push({
        id: `${idPrefix}-${index}-${enemy.id}`,
        x: nextX,
        y: nextY,
        direction: enemy.direction,
        kind,
      })
    }
  })

  return spawned
}

/**
 * Advances all active projectiles 1 cell in their travel direction.
 * Projectiles that hit a wall or go out of bounds are removed.
 */
export function advanceProjectiles(projectiles: Projectile[], maze: number[][]): Projectile[] {
  const remaining: Projectile[] = []

  for (const proj of projectiles) {
    const delta = DIRECTION_DELTAS[proj.direction]
    const nextX = proj.x + delta.dx
    const nextY = proj.y + delta.dy

    if (isOpen(nextX, nextY, maze)) {
      remaining.push({
        ...proj,
        x: nextX,
        y: nextY,
      })
    }
  }

  return remaining
}

export interface ProjectileHitResult {
  remainingProjectiles: Projectile[]
  heroHitByFire: boolean
  heroHitByIce: boolean
  heroBlockedWithShield: boolean
  companionHitByIce: boolean
  companionBlockedFire: boolean
}

/**
 * Resolves collisions between active projectiles, the hero, and the companion.
 */
export function resolveProjectileHits(
  projectiles: Projectile[],
  heroPos: Position,
  companionPos: Position,
  isHeroProtected: boolean
): ProjectileHitResult {
  const remainingProjectiles: Projectile[] = []
  let heroHitByFire = false
  let heroHitByIce = false
  let heroBlockedWithShield = false
  let companionHitByIce = false
  let companionBlockedFire = false

  for (const proj of projectiles) {
    const hitsHero = proj.x === heroPos.x && proj.y === heroPos.y
    const hitsCompanion = proj.x === companionPos.x && proj.y === companionPos.y

    if (hitsHero) {
      if (isHeroProtected) {
        heroBlockedWithShield = true
      } else if (proj.kind === 'fire') {
        heroHitByFire = true
      } else {
        heroHitByIce = true
      }
      continue
    }

    if (hitsCompanion) {
      if (proj.kind === 'ice') {
        companionHitByIce = true
      } else {
        companionBlockedFire = true
      }
      continue
    }

    remainingProjectiles.push(proj)
  }

  return {
    remainingProjectiles,
    heroHitByFire,
    heroHitByIce,
    heroBlockedWithShield,
    companionHitByIce,
    companionBlockedFire,
  }
}
