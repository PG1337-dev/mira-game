import { Position, Labyrinth, Letter, Enemy, SafeRoom, Direction } from '../types/game.types'

/**
 * Hero movement, collectible evaluation (ordered words, math answers, classic letters),
 * and enemy/unicorn AI.
 */

export function getDirectionFromKey(key: string): Direction | null {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
    case 'up':
      return 'up'
    case 'ArrowDown':
    case 's':
    case 'S':
    case 'down':
      return 'down'
    case 'ArrowLeft':
    case 'a':
    case 'A':
    case 'left':
      return 'left'
    case 'ArrowRight':
    case 'd':
    case 'D':
    case 'right':
      return 'right'
    default:
      return null
  }
}

export function moveHero(
  currentPosition: Position,
  keyOrDirection: string,
  labyrinth: Labyrinth
): Position | null {
  const direction = getDirectionFromKey(keyOrDirection)
  if (!direction) return null

  const { maze } = labyrinth
  let newX = currentPosition.x
  let newY = currentPosition.y

  switch (direction) {
    case 'up':
      newY -= 1
      break
    case 'down':
      newY += 1
      break
    case 'left':
      newX -= 1
      break
    case 'right':
      newX += 1
      break
  }

  if (isValidMove(newX, newY, maze)) {
    return { x: newX, y: newY }
  }

  return null
}

function isValidMove(x: number, y: number, maze: number[][]): boolean {
  const height = maze.length
  const width = maze[0].length

  if (x < 0 || x >= width || y < 0 || y >= height) {
    return false
  }

  if (maze[y][x] === 1) {
    return false
  }

  return true
}

export type CollectionResult =
  | { status: 'none' }
  | { status: 'collected'; letter: Letter; updatedLetters: Letter[] }
  | { status: 'wrong_order'; letter: Letter; expectedChar: string }
  | { status: 'wrong_answer'; letter: Letter }

/**
 * Returns the next expected character in an ordered word mode, or null if all are collected.
 */
export function getNextExpectedChar(letters: Letter[]): string | null {
  const uncollected = letters
    .filter(l => !l.collected)
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
  return uncollected.length > 0 ? uncollected[0].char : null
}

/**
 * Evaluates stepping onto a tile for classic, ordered-word, and math modes.
 * In ordered-word mode, duplicate letters (e.g. 'N' in SONNE) are handled gracefully:
 * stepping on ANY uncollected tile matching the next expected character collects it
 * and swaps orderIndex if needed so the header progress stays in order.
 */
export function evaluateCollectibleStep(
  position: Position,
  letters: Letter[],
  ordered: boolean = false
): CollectionResult {
  const tile = letters.find(l => l.x === position.x && l.y === position.y && !l.collected)
  if (!tile) {
    return { status: 'none' }
  }

  // Math mode: tile carries explicit isCorrect flag
  if (typeof tile.isCorrect === 'boolean') {
    if (!tile.isCorrect) {
      return { status: 'wrong_answer', letter: tile }
    }
    const updatedLetters = letters.map(l =>
      l.id === tile.id ? { ...l, collected: true } : l
    )
    return { status: 'collected', letter: tile, updatedLetters }
  }

  // Ordered word mode (German, Russian, Bilingual)
  if (ordered) {
    const uncollectedSorted = letters
      .filter(l => !l.collected)
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))

    const expected = uncollectedSorted[0]
    if (!expected) {
      return { status: 'none' }
    }

    if (tile.char !== expected.char) {
      return { status: 'wrong_order', letter: tile, expectedChar: expected.char }
    }

    // Collect this tile; if it was a duplicate later in the word, swap orderIndex with expected
    const updatedLetters = letters.map(l => {
      if (l.id === tile.id) {
        return { ...l, collected: true, orderIndex: expected.orderIndex }
      }
      if (tile.id !== expected.id && l.id === expected.id) {
        return { ...l, orderIndex: tile.orderIndex }
      }
      return l
    })

    return { status: 'collected', letter: tile, updatedLetters }
  }

  // Classic unordered name mode
  const updatedLetters = letters.map(l =>
    l.id === tile.id ? { ...l, collected: true } : l
  )
  return { status: 'collected', letter: tile, updatedLetters }
}

export function checkLetterCollection(position: Position, letters: Letter[]): Letter | null {
  const letter = letters.find(
    l => l.x === position.x && l.y === position.y && !l.collected
  )
  return letter || null
}

export function checkWin(
  position: Position,
  finishPosition: Position,
  letters: Letter[],
  isReadyOverride?: boolean
): boolean {
  const atFinish = position.x === finishPosition.x && position.y === finishPosition.y
  const ready = typeof isReadyOverride === 'boolean' ? isReadyOverride : canFinish(letters)
  return atFinish && ready
}

export function canFinish(letters: Letter[]): boolean {
  if (letters.length === 0) return true
  if (letters.some(l => typeof l.isCorrect === 'boolean')) {
    return letters.some(l => l.isCorrect && l.collected)
  }
  return letters.every(l => l.collected)
}

export function checkDragonCollision(
  heroPosition: Position,
  enemies: Enemy[],
  nowMs: number = Date.now()
): boolean {
  return enemies.some(
    enemy =>
      enemy.x === heroPosition.x &&
      enemy.y === heroPosition.y &&
      !(typeof enemy.frozenUntil === 'number' && enemy.frozenUntil > nowMs)
  )
}

export function isInSafeRoom(position: Position, safeRooms: SafeRoom[]): boolean {
  return safeRooms.some(
    room => room.x === position.x && room.y === position.y
  )
}

export function moveEnemy(enemy: Enemy, maze: number[][], nowMs: number = Date.now()): Enemy {
  if (typeof enemy.frozenUntil === 'number' && enemy.frozenUntil > nowMs) {
    return enemy
  }

  const directions: Record<Direction, { dx: number; dy: number }> = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 },
  }

  const currentDir = directions[enemy.direction]
  let newX = enemy.x + currentDir.dx
  let newY = enemy.y + currentDir.dy

  if (!isValidEnemyMove(newX, newY, maze)) {
    const possibleDirections: Direction[] = []

    for (const dir of Object.keys(directions) as Direction[]) {
      const testX = enemy.x + directions[dir].dx
      const testY = enemy.y + directions[dir].dy
      if (isValidEnemyMove(testX, testY, maze)) {
        possibleDirections.push(dir)
      }
    }

    if (possibleDirections.length > 0) {
      const newDirection = possibleDirections[Math.floor(Math.random() * possibleDirections.length)]
      newX = enemy.x + directions[newDirection].dx
      newY = enemy.y + directions[newDirection].dy

      return {
        ...enemy,
        x: newX,
        y: newY,
        direction: newDirection,
      }
    }

    const randomDirection: Direction[] = ['up', 'down', 'left', 'right']
    return {
      ...enemy,
      direction: randomDirection[Math.floor(Math.random() * randomDirection.length)],
    }
  }

  return {
    ...enemy,
    x: newX,
    y: newY,
  }
}

function isValidEnemyMove(x: number, y: number, maze: number[][]): boolean {
  const height = maze.length
  const width = maze[0].length

  if (x < 0 || x >= width || y < 0 || y >= height) {
    return false
  }

  if (maze[y][x] === 1) {
    return false
  }

  return true
}

export function moveUnicorn(
  unicorn: { x: number; y: number; id: string },
  maze: number[][],
  safeRooms: SafeRoom[],
  heroPosition: Position
): { x: number; y: number; id: string } {
  const directions = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ]

  const shuffled = [...directions].sort(() => Math.random() - 0.5)

  for (const dir of shuffled) {
    const newX = unicorn.x + dir.dx
    const newY = unicorn.y + dir.dy

    if (
      newY >= 0 &&
      newY < maze.length &&
      newX >= 0 &&
      newX < maze[0].length &&
      maze[newY][newX] === 0 &&
      !safeRooms.some(room => room.x === newX && room.y === newY) &&
      !(newX === heroPosition.x && newY === heroPosition.y)
    ) {
      return { x: newX, y: newY, id: unicorn.id }
    }
  }

  return unicorn
}
