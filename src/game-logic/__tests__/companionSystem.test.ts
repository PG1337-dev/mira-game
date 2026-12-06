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
  it('provides 10 unique fun companions for levels 1-10', () => {
    expect(LEVEL_COMPANIONS).toHaveLength(10)
    const ids = new Set(LEVEL_COMPANIONS.map(c => c.id))
    const emojis = new Set(LEVEL_COMPANIONS.map(c => c.emoji))
    expect(ids.size).toBe(10)
    expect(emojis.size).toBe(10)
    expect(getCompanionForLevel(1).level).toBe(1)
    expect(getCompanionForLevel(10).level).toBe(10)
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
    // Once thawed, dragon can catch hero again
    expect(checkDragonCollision({ x: 2, y: 1 }, [frozenDragon], now + 7000)).toBe(true)
  })
})
