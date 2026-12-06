import { describe, it, expect } from 'vitest'
import {
  getEnemyProjectileKind,
  spawnEnemyProjectiles,
  spawnCompanionProjectile,
  advanceProjectiles,
  resolveProjectileHits,
} from '../projectileSystem'
import { getCompanionForLevel, isEnemyFrozen } from '../companionSystem'
import { generateLabyrinth } from '../labyrinthGenerator'
import { Enemy, Projectile } from '../../types/game.types'

const corridorMaze: number[][] = [
  [1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1],
]

describe('projectileSystem & companion ranged powers', () => {
  it('assigns fire to dragons, ice to ice-monsters, and none to ghosts/slimes', () => {
    expect(getEnemyProjectileKind('dragon')).toBe('fire')
    expect(getEnemyProjectileKind('ice-monster')).toBe('ice')
    expect(getEnemyProjectileKind('ghost')).toBeNull()
    expect(getEnemyProjectileKind('slime')).toBeNull()
  })

  it('spawns diverse monster types when enemyCount >= 4', () => {
    const lab = generateLabyrinth(19, 19, 'MIRA', 3, 4)
    const types = new Set(lab.enemies.map(e => e.type))
    expect(types.has('dragon')).toBe(true)
    expect(types.has('ice-monster')).toBe(true)
    expect(types.has('ghost')).toBe(true)
    expect(types.has('slime')).toBe(true)
  })

  it('spawns enemy projectiles only from unfrozen ranged monsters facing an open path', () => {
    const now = 1000
    const enemies: Enemy[] = [
      { id: 'd1', type: 'dragon', x: 1, y: 1, direction: 'right', speed: 500 },
      { id: 'i1', type: 'ice-monster', x: 4, y: 1, direction: 'left', speed: 500 },
      { id: 'i2', type: 'ice-monster', x: 2, y: 1, direction: 'right', speed: 500, frozenUntil: now + 5000 },
      { id: 'g1', type: 'ghost', x: 2, y: 1, direction: 'right', speed: 500 },
    ]

    const projectiles = spawnEnemyProjectiles(enemies, corridorMaze, now)
    expect(projectiles).toHaveLength(2)
    expect(projectiles[0]).toMatchObject({ x: 2, y: 1, direction: 'right', kind: 'fire', owner: 'enemy' })
    expect(projectiles[1]).toMatchObject({ x: 3, y: 1, direction: 'left', kind: 'ice', owner: 'enemy' })
  })

  it('spawns companion projectiles according to companion tier (none -> ice -> fire -> alternating)', () => {
    expect(spawnCompanionProjectile({ x: 1, y: 1 }, 'right', getCompanionForLevel(1), corridorMaze, 1000, 0)).toBeNull()

    const frostShot = spawnCompanionProjectile({ x: 1, y: 1 }, 'right', getCompanionForLevel(3), corridorMaze, 1000, 0)
    expect(frostShot).toMatchObject({ x: 2, y: 1, kind: 'ice', owner: 'companion' })

    const fireShot = spawnCompanionProjectile({ x: 1, y: 1 }, 'right', getCompanionForLevel(5), corridorMaze, 1000, 0)
    expect(fireShot).toMatchObject({ x: 2, y: 1, kind: 'fire', owner: 'companion' })

    const dual0 = spawnCompanionProjectile({ x: 1, y: 1 }, 'right', getCompanionForLevel(7), corridorMaze, 1000, 0)
    const dual1 = spawnCompanionProjectile({ x: 1, y: 1 }, 'right', getCompanionForLevel(7), corridorMaze, 1000, 1)
    expect(dual0?.kind).toBe('fire')
    expect(dual1?.kind).toBe('ice')
  })

  it('advances projectiles down corridors and removes them when hitting a wall', () => {
    const initial: Projectile[] = [
      { id: 'p1', x: 3, y: 1, direction: 'right', kind: 'fire', owner: 'enemy' },
      { id: 'p2', x: 1, y: 1, direction: 'left', kind: 'ice', owner: 'companion' },
    ]

    const step1 = advanceProjectiles(initial, corridorMaze)
    expect(step1).toHaveLength(1)
    expect(step1[0]).toMatchObject({ id: 'p1', x: 4, y: 1 })

    const step2 = advanceProjectiles(step1, corridorMaze)
    expect(step2).toHaveLength(0)
  })

  it('resolves enemy hits on hero/companion and companion hits freezing or defeating enemies', () => {
    const now = 5000
    const enemies: Enemy[] = [
      { id: 'e1', type: 'dragon', x: 3, y: 1, direction: 'left', speed: 500 },
      { id: 'e2', type: 'ghost', x: 4, y: 1, direction: 'left', speed: 500 },
    ]
    const projectiles: Projectile[] = [
      { id: 'c1', x: 3, y: 1, direction: 'right', kind: 'ice', owner: 'companion' },
      { id: 'c2', x: 4, y: 1, direction: 'right', kind: 'fire', owner: 'companion' },
      { id: 'e-ice', x: 2, y: 1, direction: 'left', kind: 'ice', owner: 'enemy' },
    ]

    const res = resolveProjectileHits(
      projectiles,
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      false,
      enemies,
      now,
      true // Tier 5 reflects enemy ice!
    )

    expect(res.frozenByCompanionShot).toHaveLength(1)
    expect(res.defeatedByCompanionFire).toHaveLength(1)
    expect(res.updatedEnemies).toHaveLength(1)
    expect(isEnemyFrozen(res.updatedEnemies[0], now + 1000)).toBe(true)
    expect(res.companionReflectedIce).toBe(true)
    expect(res.companionHitByIce).toBe(false)
    expect(res.remainingProjectiles).toHaveLength(0)
  })
})
