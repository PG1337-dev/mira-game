import { describe, it, expect } from 'vitest'
import {
  LEVEL_COMPANIONS,
  DRAGON_FREEZE_DURATION_MS,
  getCompanionForLevel,
  computeCompanionPosition,
  applyCompanionFreeze,
  isEnemyFrozen,
} from '../companionSystem'
import { checkDragonCollision, moveEnemy } from '../heroController'
import { Enemy } from '../../types/game.types'

const maze: number[][] = [
  [1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1],
]

describe('companionSystem', () => {
  it('grows in scale and unlocks progressive abilities across levels 1-10', () => {
    expect(LEVEL_COMPANIONS).toHaveLength(10)

    const lvl1 = getCompanionForLevel(1)
    const lvl3 = getCompanionForLevel(3)
    const lvl5 = getCompanionForLevel(5)
    const lvl7 = getCompanionForLevel(7)
    const lvl9 = getCompanionForLevel(9)
    const lvl10 = getCompanionForLevel(10)

    // Grows visibly from level 1 -> 10
    expect(lvl1.scale).toBeLessThan(lvl3.scale)
    expect(lvl3.scale).toBeLessThan(lvl5.scale)
    expect(lvl5.scale).toBeLessThan(lvl7.scale)
    expect(lvl7.scale).toBeLessThan(lvl10.scale)

    // Progressive ability unlocks
    expect(lvl1.canShootIce).toBe(false)
    expect(lvl1.canShootFire).toBe(false)

    expect(lvl3.canShootIce).toBe(true)
    expect(lvl3.canShootFire).toBe(false)

    expect(lvl5.canShootFire).toBe(true)

    expect(lvl7.canShootIce).toBe(true)
    expect(lvl7.canShootFire).toBe(true)

    expect(lvl9.reflectsIce).toBe(true)
    expect(lvl10.tier).toBe(5)
  })

  it('places companion directly in front of the hero when cell is open', () => {
    expect(computeCompanionPosition({ x: 1, y: 1 }, 'right', maze)).toEqual({ x: 2, y: 1 })
    expect(computeCompanionPosition({ x: 1, y: 1 }, 'down', maze)).toEqual({ x: 1, y: 2 })
  })

  it('falls back to an adjacent open cell when facing a wall', () => {
    const pos = computeCompanionPosition({ x: 1, y: 1 }, 'up', maze)
    expect(maze[pos.y][pos.x]).toBe(0)
    expect(pos).not.toEqual({ x: 1, y: 1 })
  })

  it('freezes nearby dragons (distance <= 1) and leaves distant dragons unfrozen', () => {
    const now = 10000
    const enemies: Enemy[] = [
      { id: 'd1', type: 'dragon', x: 2, y: 1, direction: 'left', speed: 500 },
      { id: 'd2', type: 'dragon', x: 3, y: 3, direction: 'up', speed: 500 },
    ]

    const { updatedEnemies, newlyFrozen } = applyCompanionFreeze({ x: 1, y: 1 }, enemies, now)
    expect(newlyFrozen).toHaveLength(1)
    expect(newlyFrozen[0].id).toBe('d1')
    expect(isEnemyFrozen(updatedEnemies[0], now + 1000)).toBe(true)
    expect(isEnemyFrozen(updatedEnemies[0], now + DRAGON_FREEZE_DURATION_MS + 1)).toBe(false)
    expect(isEnemyFrozen(updatedEnemies[1], now + 1000)).toBe(false)
  })

  it('prevents frozen dragons from moving or catching the hero', () => {
    const now = 5000
    const frozenDragon: Enemy = {
      id: 'd1',
      type: 'dragon',
      x: 2,
      y: 1,
      direction: 'right',
      speed: 500,
      frozenUntil: now + 6000,
    }

    expect(moveEnemy(frozenDragon, maze, now + 1000)).toEqual(frozenDragon)
    expect(checkDragonCollision({ x: 2, y: 1 }, [frozenDragon], now + 1000)).toBe(false)
    expect(checkDragonCollision({ x: 2, y: 1 }, [frozenDragon], now + 7000)).toBe(true)
  })
})
