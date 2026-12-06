export type Direction = 'up' | 'down' | 'left' | 'right'

export type GameMode = 'name' | 'math' | 'german' | 'russian' | 'bilingual'

export type HeroSkin = 'anime' | 'cat' | 'princess' | 'fairy' | 'astronaut'

export type WorldThemeId = 'neon-space' | 'magic-forest' | 'candy-castle' | 'ice-palace'

export interface Position {
  x: number
  y: number
}

export interface Letter extends Position {
  id: string
  char: string
  collected: boolean
  orderIndex?: number
  isCorrect?: boolean
}

export interface SafeRoom extends Position {
  id: string
}

export type EnemyType = 'dragon' | 'ice-monster' | 'ghost' | 'slime'

export type ProjectileKind = 'fire' | 'ice'

export type ProjectileOwner = 'enemy' | 'companion'

export interface Projectile extends Position {
  id: string
  direction: Direction
  kind: ProjectileKind
  owner: ProjectileOwner
}

export interface Enemy extends Position {
  id: string
  type: EnemyType
  direction: Direction
  speed: number
  frozenUntil?: number
}

export type CompanionTier = 1 | 2 | 3 | 4 | 5

export interface CompanionConfig {
  level: number
  tier: CompanionTier
  id: string
  name: string
  emoji: string
  scale: number
  accentColor: string
  catchphrase: string
  canShootIce: boolean
  canShootFire: boolean
  shootIntervalMs: number
  reflectsIce: boolean
  abilitySummary: string
}

export interface Companion extends Position {
  config: CompanionConfig
}

export type BubbleShieldStatus = 'ready' | 'active' | 'cooldown'

export interface BubbleShieldState {
  status: BubbleShieldStatus
  remainingSeconds: number
}

export interface Unicorn extends Position {
  id: string
}

export interface MathProblem {
  prompt: string
  answer: number
  options: number[]
}

export interface WordEntry {
  emoji: string
  de: string
  deArticle: string
  ru: string
  ruDisplay: string
  difficulty: 1 | 2 | 3
}

export interface LevelChallenge {
  mode: GameMode
  ordered: boolean
  targetWord?: string
  displayPrompt: string
  emoji?: string
  speechText?: string
  speechLang?: 'de-DE' | 'ru-RU'
  hintText?: string
  mathProblems?: MathProblem[]
}

export interface Labyrinth {
  maze: number[][]
  start: Position
  finish: Position
  width: number
  height: number
  letters: Letter[]
  safeRooms: SafeRoom[]
  enemies: Enemy[]
  unicorn: Unicorn | null
}

export type CellType = 'wall' | 'path' | 'start' | 'finish' | 'safeRoom'

export interface GameState {
  labyrinth: Labyrinth
  heroPosition: Position
  isGameActive: boolean
  hasWon: boolean
  completionTime: number
  collectedLetters: string[]
  currentLevel: number
  lives: number
}

export interface LevelConfig {
  level: number
  mazeSize: number
  enemyCount: number
  safeRoomCount: number
  enemySpeed: number
  worldTheme: WorldThemeId
}

export interface PlayerProgress {
  totalStars: number
  selectedSkin: HeroSkin
  dpadSide: 'right' | 'left'
  bestStarsByKey: Record<string, number>
}
