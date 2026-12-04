import { describe, it, expect } from 'vitest'
import { generateLabyrinth, spawnMathCollectibles } from '../labyrinthGenerator'
import { generateMathProblem } from '../educationalContent'

describe('labyrinthGenerator', () => {
  it('generates a solvable labyrinth with all requested letters on open path cells', () => {
    const lab = generateLabyrinth(15, 15, 'MIRA', 3, 1, { ordered: true })

    expect(lab.maze).toHaveLength(15)
    expect(lab.maze[0]).toHaveLength(15)
    expect(lab.maze[lab.start.y][lab.start.x]).toBe(0)
    expect(lab.maze[lab.finish.y][lab.finish.x]).toBe(0)

    expect(lab.letters).toHaveLength(4)
    lab.letters.forEach((letter, idx) => {
      expect(lab.maze[letter.y][letter.x]).toBe(0)
      expect(letter.orderIndex).toBe(idx)
      expect(letter.collected).toBe(false)
    })

    expect(lab.safeRooms).toHaveLength(3)
    expect(lab.enemies).toHaveLength(1)
    expect(lab.unicorn).not.toBeNull()
  })

  it('generates math collectibles with exactly 1 correct answer and 3 distractors', () => {
    const problem = generateMathProblem(2)
    const lab = generateLabyrinth(15, 15, '', 2, 1, { mathProblem: problem })

    expect(lab.letters).toHaveLength(4)
    const correctTiles = lab.letters.filter(l => l.isCorrect === true)
    const wrongTiles = lab.letters.filter(l => l.isCorrect === false)
    expect(correctTiles).toHaveLength(1)
    expect(wrongTiles).toHaveLength(3)
    expect(correctTiles[0].char).toBe(String(problem.answer))
  })

  it('spawns subsequent math collectibles away from hero, start, finish, and safe rooms', () => {
    const lab = generateLabyrinth(15, 15, 'MIRA', 3, 1)
    const problem = generateMathProblem(4)
    const heroPos = { x: 3, y: 3 }
    const tiles = spawnMathCollectibles(lab.maze, problem, lab.start, lab.finish, lab.safeRooms, heroPos)

    expect(tiles).toHaveLength(4)
    tiles.forEach(tile => {
      expect(lab.maze[tile.y][tile.x]).toBe(0)
      expect(tile.x === heroPos.x && tile.y === heroPos.y).toBe(false)
      expect(lab.safeRooms.some(r => r.x === tile.x && r.y === tile.y)).toBe(false)
    })
  })
})
