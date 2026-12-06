import { describe, it, expect } from 'vitest'
import {
  getEnemyProjectileKind,
  spawnEnemyProjectiles,
  advanceProjectiles,
  resolveProjectileHits,
} from '../projectileSystem'
import { generateLabyrinth } from '../labyrinthGenerator'
import { Enemy, Projectile } from '../../types/game.types'

const corridorMaze: number[][] = [
  [1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1],
]

describe('projectileSystem & monster variety', () => {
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

  it('spawns fire/ice projectiles only from unfrozen ranged monsters facing an open path', () => {
    const now = 1000
    const enemies: Enemy[] = [
      { id: 'd1', type: 'dragon', x: 1, y: 1, direction: 'right', speed: 500 },
      { id: 'i1', type: 'ice-monster', x: 4, y: 1, direction: 'left', speed: 500 },
      { id: 'i2', type: 'ice-monster', x: 2, y: 1, direction: 'right', speed: 500, frozenUntil: now + 5000 },
      { id: 'g1', type: 'ghost', x: 2, y: 1, direction: 'right', speed: 500 },
    ]

    const projectiles = spawnEnemyProjectiles(enemies, corridorMaze, now)
    expect(projectiles).toHaveLength(2)
    expect(projectiles[0]).toMatchObject({ x: 2, y: 1, direction: 'right', kind: 'fire' })
    expect(projectiles[1]).toMatchObject({ x: 3, y: 1, direction: 'left', kind: 'ice' })
  })

  it('advances projectiles down corridors and removes them when hitting a wall', () => {
    const initial: Projectile[] = [
      { id: 'p1', x: 3, y: 1, direction: 'right', kind: 'fire' },
      { id: 'p2', x: 1, y: 1, direction: 'left', kind: 'ice' },
    ]

    const step1 = advanceProjectiles(initial, corridorMaze)
    expect(step1).toHaveLength(1)
    expect(step1[0]).toMatchObject({ id: 'p1', x: 4, y: 1 })

    const step2 = advanceProjectiles(step1, corridorMaze)
    expect(step2).toHaveLength(0)
  })

  it('resolves fire/ice hits on hero, bubble shield, and companion', () => {
    const projectiles: Projectile[] = [
      { id: 'p1', x: 2, y: 1, direction: 'right', kind: 'ice' },
      { id: 'p2', x: 3, y: 1, direction: 'left', kind: 'fire' },
      { id: 'p3', x: 4, y: 1, direction: 'left', kind: 'ice' },
    ]

    // Unprotected hero hit by ice, companion blocks fire
    const res1 = resolveProjectileHits(projectiles, { x: 2, y: 1 }, { x: 3, y: 1 }, false)
    expect(res1.heroHitByIce).toBe(true)
    expect(res1.heroHitByFire).toBe(false)
    expect(res1.companionBlockedFire).toBe(true)
    expect(res1.remainingProjectiles).toHaveLength(1)

    // Protected hero (bubble shield or safe room) blocks ice safely
    const res2 = resolveProjectileHits(projectiles, { x: 2, y: 1 }, { x: 4, y: 1 }, true)
    expect(res2.heroBlockedWithShield).toBe(true)
    expect(res2.heroHitByIce).toBe(false)
    expect(res2.companionHitByIce).toBe(true)
    expect(res2.remainingProjectiles).toHaveLength(1)
  })
})
