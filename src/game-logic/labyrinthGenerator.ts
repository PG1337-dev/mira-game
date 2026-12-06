import { Labyrinth, Position, Letter, SafeRoom, Enemy, EnemyType, Unicorn, MathProblem } from '../types/game.types'

export interface LabyrinthOptions {
  ordered?: boolean
  mathProblem?: MathProblem
}

/**
 * Generates a labyrinth maze using recursive backtracking algorithm.
 * Creates a maze with a guaranteed path from start to finish.
 * Scatters either word/name letters or math answer crystals throughout the maze.
 */
export function generateLabyrinth(
  width: number,
  height: number,
  targetWord: string,
  safeRoomCount: number = 0,
  enemyCount: number = 0,
  options: LabyrinthOptions = {}
): Labyrinth {
  const maze: number[][] = Array(height).fill(null).map(() => Array(width).fill(1))
  const start: Position = { x: 1, y: 1 }
  const finish: Position = { x: width - 2, y: height - 2 }
  const visited: boolean[][] = Array(height).fill(null).map(() => Array(width).fill(false))

  function carve(x: number, y: number): void {
    maze[y][x] = 0
    visited[y][x] = true

    const directions = [
      { dx: 2, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: -2, dy: 0 },
      { dx: 0, dy: -2 },
    ]

    shuffleArray(directions)

    for (const dir of directions) {
      const newX = x + dir.dx
      const newY = y + dir.dy

      if (
        newX > 0 &&
        newX < width - 1 &&
        newY > 0 &&
        newY < height - 1 &&
        !visited[newY][newX]
      ) {
        maze[y + dir.dy / 2][x + dir.dx / 2] = 0
        carve(newX, newY)
      }
    }
  }

  carve(start.x, start.y)
  maze[finish.y][finish.x] = 0
  ensurePathToFinish(maze, start, finish)

  const letters = options.mathProblem
    ? spawnMathCollectibles(maze, options.mathProblem, start, finish, [], start)
    : generateLetterPositions(maze, targetWord, start, finish, Boolean(options.ordered))

  const safeRooms = generateSafeRooms(maze, safeRoomCount, start, finish, letters)
  const enemies = generateEnemies(maze, enemyCount, start, finish, letters, safeRooms)
  const unicorn = generateUnicorn(maze, start, finish, letters, safeRooms, enemies, enemyCount > 0)

  return {
    maze,
    start,
    finish,
    width,
    height,
    letters,
    safeRooms,
    enemies,
    unicorn,
  }
}

export function spawnMathCollectibles(
  maze: number[][],
  problem: MathProblem,
  start: Position,
  finish: Position,
  safeRooms: SafeRoom[],
  heroPosition: Position
): Letter[] {
  const height = maze.length
  const width = maze[0].length

  const availablePositions: Position[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        maze[y][x] === 0 &&
        !(x === start.x && y === start.y) &&
        !(x === finish.x && y === finish.y) &&
        !(x === heroPosition.x && y === heroPosition.y) &&
        !safeRooms.some(r => r.x === x && r.y === y)
      ) {
        availablePositions.push({ x, y })
      }
    }
  }

  shuffleArray(availablePositions)

  // Prefer cells at least 2 steps away from hero when possible
  const farPositions = availablePositions.filter(
    p => Math.abs(p.x - heroPosition.x) + Math.abs(p.y - heroPosition.y) >= 3
  )
  const pool = farPositions.length >= problem.options.length ? farPositions : availablePositions

  return problem.options.slice(0, pool.length).map((value, index) => ({
    id: `math-${index}-${value}`,
    x: pool[index].x,
    y: pool[index].y,
    char: String(value),
    collected: false,
    isCorrect: value === problem.answer,
  }))
}

function generateLetterPositions(
  maze: number[][],
  targetWord: string,
  start: Position,
  finish: Position,
  ordered: boolean
): Letter[] {
  const letters: Letter[] = []
  const height = maze.length
  const width = maze[0].length

  const availablePositions: Position[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        maze[y][x] === 0 &&
        !(x === start.x && y === start.y) &&
        !(x === finish.x && y === finish.y)
      ) {
        availablePositions.push({ x, y })
      }
    }
  }

  shuffleArray(availablePositions)

  const chars = targetWord.replace(/\s+/g, '').toUpperCase().split('')
  for (let i = 0; i < chars.length && i < availablePositions.length; i++) {
    letters.push({
      id: `letter-${i}-${chars[i]}`,
      ...availablePositions[i],
      char: chars[i],
      collected: false,
      orderIndex: ordered ? i : undefined,
    })
  }

  return letters
}

function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
}

function generateSafeRooms(
  maze: number[][],
  count: number,
  start: Position,
  finish: Position,
  letters: Letter[]
): SafeRoom[] {
  const safeRooms: SafeRoom[] = []
  const height = maze.length
  const width = maze[0].length

  if (count === 0) return safeRooms

  const availablePositions: Position[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        maze[y][x] === 0 &&
        !(x === start.x && y === start.y) &&
        !(x === finish.x && y === finish.y) &&
        !letters.some(l => l.x === x && l.y === y)
      ) {
        availablePositions.push({ x, y })
      }
    }
  }

  shuffleArray(availablePositions)

  for (let i = 0; i < Math.min(count, availablePositions.length); i++) {
    safeRooms.push({
      ...availablePositions[i],
      id: `safe-${i}`,
    })
  }

  return safeRooms
}

function generateEnemies(
  maze: number[][],
  count: number,
  start: Position,
  finish: Position,
  letters: Letter[],
  safeRooms: SafeRoom[]
): Enemy[] {
  const enemies: Enemy[] = []
  const height = maze.length
  const width = maze[0].length

  if (count === 0) return enemies

  const availablePositions: Position[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        maze[y][x] === 0 &&
        !(x === start.x && y === start.y) &&
        !(x === finish.x && y === finish.y) &&
        !letters.some(l => l.x === x && l.y === y) &&
        !safeRooms.some(r => r.x === x && r.y === y)
      ) {
        const distanceFromStart = Math.abs(x - start.x) + Math.abs(y - start.y)
        if (distanceFromStart > 5) {
          availablePositions.push({ x, y })
        }
      }
    }
  }

  shuffleArray(availablePositions)

  const directions: ('up' | 'down' | 'left' | 'right')[] = ['up', 'down', 'left', 'right']
  const enemyTypes: EnemyType[] = ['dragon', 'ice-monster', 'ghost', 'slime']

  for (let i = 0; i < Math.min(count, availablePositions.length); i++) {
    const type = enemyTypes[i % enemyTypes.length]
    enemies.push({
      ...availablePositions[i],
      id: `${type}-${i}`,
      type,
      direction: directions[Math.floor(Math.random() * directions.length)],
      speed: 1000,
    })
  }

  return enemies
}

function generateUnicorn(
  maze: number[][],
  start: Position,
  finish: Position,
  letters: Letter[],
  safeRooms: SafeRoom[],
  enemies: Enemy[],
  shouldGenerate: boolean
): Unicorn | null {
  if (!shouldGenerate) return null

  const height = maze.length
  const width = maze[0].length

  const availablePositions: Position[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        maze[y][x] === 0 &&
        !(x === start.x && y === start.y) &&
        !(x === finish.x && y === finish.y) &&
        !letters.some(l => l.x === x && l.y === y) &&
        !safeRooms.some(r => r.x === x && r.y === y) &&
        !enemies.some(e => e.x === x && e.y === y)
      ) {
        const distanceFromStart = Math.abs(x - start.x) + Math.abs(y - start.y)
        if (distanceFromStart > 3 && distanceFromStart < 15) {
          availablePositions.push({ x, y })
        }
      }
    }
  }

  if (availablePositions.length === 0) return null

  const randomIndex = Math.floor(Math.random() * availablePositions.length)
  const position = availablePositions[randomIndex]

  return {
    ...position,
    id: 'magical-unicorn',
  }
}

function ensurePathToFinish(maze: number[][], start: Position, finish: Position): void {
  const height = maze.length
  const width = maze[0].length
  const visited: boolean[][] = Array(height).fill(null).map(() => Array(width).fill(false))

  function canReach(x: number, y: number, targetX: number, targetY: number): boolean {
    if (x === targetX && y === targetY) return true
    if (x < 0 || x >= width || y < 0 || y >= height) return false
    if (maze[y][x] === 1 || visited[y][x]) return false

    visited[y][x] = true

    return (
      canReach(x + 1, y, targetX, targetY) ||
      canReach(x - 1, y, targetX, targetY) ||
      canReach(x, y + 1, targetX, targetY) ||
      canReach(x, y - 1, targetX, targetY)
    )
  }

  const pathExists = canReach(start.x, start.y, finish.x, finish.y)

  if (!pathExists) {
    let x = start.x
    let y = start.y

    while (x !== finish.x || y !== finish.y) {
      maze[y][x] = 0

      if (x < finish.x) x++
      else if (x > finish.x) x--
      else if (y < finish.y) y++
      else if (y > finish.y) y--
    }
    maze[finish.y][finish.x] = 0
  }
}
