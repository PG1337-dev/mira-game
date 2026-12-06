import {
  CompanionConfig,
  Direction,
  Enemy,
  EnemyType,
  Position,
  Projectile,
  ProjectileKind,
} from '../types/game.types'
import { DRAGON_FREEZE_DURATION_MS, isEnemyFrozen } from './companionSystem'

export const HERO_FREEZE_DURATION_MS = 3000 // 3 seconds freeze when hit by enemy ice bolt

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
  idPrefix: string = `eproj-${nowMs}`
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
        owner: 'enemy',
      })
    }
  })

  return spawned
}

/**
 * Spawns a friendly fire or ice projectile from the evolving human companion
 * if the companion has unlocked ranged abilities (Tier 2+).
 */
export function spawnCompanionProjectile(
  companionPos: Position,
  direction: Direction,
  config: CompanionConfig,
  maze: number[][],
  nowMs: number,
  shotCounter: number = 0
): Projectile | null {
  if (!config.canShootIce && !config.canShootFire) return null

  let kind: ProjectileKind
  if (config.canShootFire && config.canShootIce) {
    kind = shotCounter % 2 === 0 ? 'fire' : 'ice'
  } else if (config.canShootFire) {
    kind = 'fire'
  } else {
    kind = 'ice'
  }

  const delta = DIRECTION_DELTAS[direction]
  const nextX = companionPos.x + delta.dx
  const nextY = companionPos.y + delta.dy

  if (!isOpen(nextX, nextY, maze)) {
    return null
  }

  return {
    id: `cproj-${nowMs}-${shotCounter}`,
    x: nextX,
    y: nextY,
    direction,
    kind,
    owner: 'companion',
  }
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
  updatedEnemies: Enemy[]
  heroHitByFire: boolean
  heroHitByIce: boolean
  heroBlockedWithShield: boolean
  companionHitByIce: boolean
  companionBlockedFire: boolean
  companionReflectedIce: boolean
  frozenByCompanionShot: Enemy[]
  defeatedByCompanionFire: Enemy[]
}

/**
 * Resolves collisions for both enemy projectiles (hitting hero/companion)
 * and friendly companion projectiles (freezing or defeating monsters!).
 */
export function resolveProjectileHits(
  projectiles: Projectile[],
  heroPos: Position,
  companionPos: Position,
  isHeroProtected: boolean,
  enemies: Enemy[] = [],
  nowMs: number = Date.now(),
  companionReflectsIce: boolean = false
): ProjectileHitResult {
  const remainingProjectiles: Projectile[] = []
  let currentEnemies = [...enemies]
  let heroHitByFire = false
  let heroHitByIce = false
  let heroBlockedWithShield = false
  let companionHitByIce = false
  let companionBlockedFire = false
  let companionReflectedIce = false
  const frozenByCompanionShot: Enemy[] = []
  const defeatedByCompanionFire: Enemy[] = []

  for (const proj of projectiles) {
    if (proj.owner === 'companion') {
      const hitEnemyIdx = currentEnemies.findIndex(e => e.x === proj.x && e.y === proj.y)
      if (hitEnemyIdx !== -1) {
        const target = currentEnemies[hitEnemyIdx]
        if (proj.kind === 'fire') {
          defeatedByCompanionFire.push(target)
          currentEnemies.splice(hitEnemyIdx, 1)
        } else {
          const frozen: Enemy = { ...target, frozenUntil: nowMs + DRAGON_FREEZE_DURATION_MS }
          currentEnemies[hitEnemyIdx] = frozen
          frozenByCompanionShot.push(frozen)
        }
        continue
      }
      remainingProjectiles.push(proj)
      continue
    }

    // Enemy projectile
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
        if (companionReflectsIce) {
          companionReflectedIce = true
        } else {
          companionHitByIce = true
        }
      } else {
        companionBlockedFire = true
      }
      continue
    }

    remainingProjectiles.push(proj)
  }

  return {
    remainingProjectiles,
    updatedEnemies: currentEnemies,
    heroHitByFire,
    heroHitByIce,
    heroBlockedWithShield,
    companionHitByIce,
    companionBlockedFire,
    companionReflectedIce,
    frozenByCompanionShot,
    defeatedByCompanionFire,
  }
}
