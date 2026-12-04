import { describe, it, expect } from 'vitest'
import {
  getDirectionFromKey,
  moveHero,
  evaluateCollectibleStep,
  getNextExpectedChar,
  canFinish,
  checkWin,
  checkDragonCollision,
  isInSafeRoom,
  moveEnemy,
  moveUnicorn,
} from '../heroController'
import { Labyrinth, Letter } from '../../types/game.types'

const simpleMaze: number[][] = [
  [1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1],
]

const baseLabyrinth: Labyrinth = {
  maze: simpleMaze,
  start: { x: 1, y: 1 },
  finish: { x: 3, y: 3 },
  width: 5,
  height: 5,
  letters: [],
  safeRooms: [{ id: 'safe-0', x: 1, y: 3 }],
  enemies: [],
  unicorn: null,
}

describe('heroController', () => {
  describe('getDirectionFromKey', () => {
    it('maps Arrow keys, WASD, and direction strings', () => {
      expect(getDirectionFromKey('ArrowUp')).toBe('up')
      expect(getDirectionFromKey('w')).toBe('up')
      expect(getDirectionFromKey('up')).toBe('up')
      expect(getDirectionFromKey('ArrowDown')).toBe('down')
      expect(getDirectionFromKey('S')).toBe('down')
      expect(getDirectionFromKey('ArrowLeft')).toBe('left')
      expect(getDirectionFromKey('a')).toBe('left')
      expect(getDirectionFromKey('ArrowRight')).toBe('right')
      expect(getDirectionFromKey('d')).toBe('right')
      expect(getDirectionFromKey('Space')).toBeNull()
    })
  })

  describe('moveHero', () => {
    it('moves to open adjacent cell and blocks walls', () => {
      expect(moveHero({ x: 1, y: 1 }, 'right', baseLabyrinth)).toEqual({ x: 2, y: 1 })
      expect(moveHero({ x: 1, y: 1 }, 'ArrowDown', baseLabyrinth)).toEqual({ x: 1, y: 2 })
      expect(moveHero({ x: 1, y: 1 }, 'ArrowUp', baseLabyrinth)).toBeNull()
      expect(moveHero({ x: 1, y: 1 }, 'left', baseLabyrinth)).toBeNull()
    })
  })

  describe('evaluateCollectibleStep', () => {
    it('collects letters in any order in classic mode', () => {
      const letters: Letter[] = [
        { id: '0', x: 2, y: 1, char: 'M', collected: false },
        { id: '1', x: 3, y: 1, char: 'I', collected: false },
      ]
      const res = evaluateCollectibleStep({ x: 3, y: 1 }, letters, false)
      expect(res.status).toBe('collected')
      if (res.status === 'collected') {
        expect(res.letter.char).toBe('I')
        expect(res.updatedLetters[1].collected).toBe(true)
        expect(res.updatedLetters[0].collected).toBe(false)
      }
    })

    it('enforces strict order in ordered word mode', () => {
      const letters: Letter[] = [
        { id: '0', x: 2, y: 1, char: 'B', collected: false, orderIndex: 0 },
        { id: '1', x: 3, y: 1, char: 'Ä', collected: false, orderIndex: 1 },
        { id: '2', x: 3, y: 2, char: 'R', collected: false, orderIndex: 2 },
      ]

      const wrong = evaluateCollectibleStep({ x: 3, y: 1 }, letters, true)
      expect(wrong.status).toBe('wrong_order')
      if (wrong.status === 'wrong_order') {
        expect(wrong.expectedChar).toBe('B')
      }

      const right = evaluateCollectibleStep({ x: 2, y: 1 }, letters, true)
      expect(right.status).toBe('collected')
      if (right.status === 'collected') {
        expect(getNextExpectedChar(right.updatedLetters)).toBe('Ä')
      }
    })

    it('handles duplicate letters gracefully in ordered mode (e.g. SONNE)', () => {
      const letters: Letter[] = [
        { id: '0', x: 1, y: 1, char: 'S', collected: true, orderIndex: 0 },
        { id: '1', x: 2, y: 1, char: 'O', collected: true, orderIndex: 1 },
        { id: '2', x: 3, y: 1, char: 'N', collected: false, orderIndex: 2 },
        { id: '3', x: 3, y: 2, char: 'N', collected: false, orderIndex: 3 },
        { id: '4', x: 3, y: 3, char: 'E', collected: false, orderIndex: 4 },
      ]

      // Stepping on the SECOND 'N' tile first should still succeed and swap orderIndex!
      const res = evaluateCollectibleStep({ x: 3, y: 2 }, letters, true)
      expect(res.status).toBe('collected')
      if (res.status === 'collected') {
        const collectedTile = res.updatedLetters.find(l => l.id === '3')!
        const remainingN = res.updatedLetters.find(l => l.id === '2')!
        expect(collectedTile.collected).toBe(true)
        expect(collectedTile.orderIndex).toBe(2)
        expect(remainingN.collected).toBe(false)
        expect(remainingN.orderIndex).toBe(3)
        expect(getNextExpectedChar(res.updatedLetters)).toBe('N')
      }
    })

    it('evaluates math mode correct and distractor tiles', () => {
      const mathTiles: Letter[] = [
        { id: 'm0', x: 2, y: 1, char: '12', collected: false, isCorrect: true },
        { id: 'm1', x: 3, y: 1, char: '14', collected: false, isCorrect: false },
      ]

      const wrong = evaluateCollectibleStep({ x: 3, y: 1 }, mathTiles, false)
      expect(wrong.status).toBe('wrong_answer')

      const right = evaluateCollectibleStep({ x: 2, y: 1 }, mathTiles, false)
      expect(right.status).toBe('collected')
      if (right.status === 'collected') {
        expect(canFinish(right.updatedLetters)).toBe(true)
      }
    })
  })

  describe('win, collision, safe room, enemy and unicorn movement', () => {
    it('checks win only when at finish and ready', () => {
      const letters: Letter[] = [
        { id: '0', x: 2, y: 1, char: 'A', collected: true },
      ]
      expect(checkWin({ x: 3, y: 3 }, { x: 3, y: 3 }, letters)).toBe(true)
      expect(checkWin({ x: 3, y: 3 }, { x: 3, y: 3 }, letters, false)).toBe(false)
      expect(checkWin({ x: 2, y: 3 }, { x: 3, y: 3 }, letters)).toBe(false)
    })

    it('detects dragon collision and safe rooms', () => {
      expect(
        checkDragonCollision({ x: 2, y: 1 }, [{ id: 'd1', type: 'dragon', x: 2, y: 1, direction: 'left', speed: 500 }])
      ).toBe(true)
      expect(isInSafeRoom({ x: 1, y: 3 }, baseLabyrinth.safeRooms)).toBe(true)
      expect(isInSafeRoom({ x: 2, y: 1 }, baseLabyrinth.safeRooms)).toBe(false)
    })

    it('moves enemy and unicorn only onto valid path cells', () => {
      const movedEnemy = moveEnemy(
        { id: 'd1', type: 'dragon', x: 1, y: 1, direction: 'up', speed: 500 },
        simpleMaze
      )
      expect(simpleMaze[movedEnemy.y][movedEnemy.x]).toBe(0)

      const movedUnicorn = moveUnicorn(
        { id: 'magical-unicorn', x: 2, y: 1 },
        simpleMaze,
        baseLabyrinth.safeRooms,
        { x: 1, y: 1 }
      )
      expect(movedUnicorn.id).toBe('magical-unicorn')
      expect(simpleMaze[movedUnicorn.y][movedUnicorn.x]).toBe(0)
      expect(movedUnicorn).not.toEqual({ id: 'magical-unicorn', x: 1, y: 1 })
    })
  })
})
