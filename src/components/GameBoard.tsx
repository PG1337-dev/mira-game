import { useState, useEffect, useCallback, useRef } from 'react'
import styled, { keyframes, css } from 'styled-components'
import Labyrinth from './Labyrinth'
import Hero from './Hero'
import Dragon from './Dragon'
import Unicorn from './Unicorn'
import Companion from './Companion'
import ProjectileSprite from './ProjectileSprite'
import MagicSparkles from './MagicSparkles'
import TouchControls from './TouchControls'
import { ParticleBurst, BurstEvent } from './ParticleBurst'
import Timer from './Timer'
import WinModal from './WinModal'
import { generateLabyrinth, spawnMathCollectibles } from '../game-logic/labyrinthGenerator'
import {
  moveHero,
  getDirectionFromKey,
  evaluateCollectibleStep,
  getNextExpectedChar,
  checkWin,
  canFinish,
  checkDragonCollision,
  isInSafeRoom,
  moveEnemy,
  moveUnicorn,
} from '../game-logic/heroController'
import { buildLevelChallenge, calculateStars } from '../game-logic/educationalContent'
import {
  createInitialBubbleShield,
  activateBubbleShield,
  tickBubbleShield,
  isBubbleActive,
  formatShieldTimer,
} from '../game-logic/bubbleShield'
import {
  getCompanionForLevel,
  computeCompanionPosition,
  applyCompanionFreeze,
  isEnemyFrozen,
} from '../game-logic/companionSystem'
import {
  HERO_FREEZE_DURATION_MS,
  spawnEnemyProjectiles,
  spawnCompanionProjectile,
  advanceProjectiles,
  resolveProjectileHits,
} from '../game-logic/projectileSystem'
import { computeCellSize, detectTouchDevice } from '../game-logic/boardScaling'
import { speakWord } from '../game-logic/speechSystem'
import { getLevelConfig, MAX_LEVEL } from '../game-logic/levelConfig'
import { soundSystem } from '../game-logic/soundSystem'
import { WORLD_THEMES } from '../styles/worldThemes'
import {
  Direction,
  GameMode,
  HeroSkin,
  Labyrinth as LabyrinthType,
  Letter,
  Enemy,
  Position,
  Unicorn as UnicornType,
  LevelChallenge,
  BubbleShieldState,
  Projectile,
} from '../types/game.types'

const shakeAnim = keyframes`
  0%, 100% { transform: translate(0, 0); }
  20% { transform: translate(-8px, 4px); }
  40% { transform: translate(8px, -4px); }
  60% { transform: translate(-6px, -3px); }
  80% { transform: translate(6px, 3px); }
`

const BoardContainer = styled.div<{ bgGradient: string }>`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 10px 12px;
  background: ${props => props.bgGradient};
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
`

const Header = styled.div<{ borderColor: string; headerBg: string }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 1020px;
  margin-bottom: 10px;
  padding: 10px 16px;
  background: ${props => props.headerBg};
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 2px solid ${props => props.borderColor};
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  flex-wrap: wrap;
`

const ChallengeBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 180px;
`

const PromptRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 800;
  color: #ffffff;
`

const MathEquation = styled.span`
  padding: 4px 12px;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(0, 240, 255, 0.25), rgba(255, 0, 255, 0.25));
  border: 1.5px solid #00f0ff;
  font-size: 22px;
  letter-spacing: 1px;
  color: #ffffff;
`

const SpeakButton = styled.button`
  padding: 4px 10px;
  border-radius: 999px;
  border: 1.5px solid #00f0ff;
  background: rgba(0, 240, 255, 0.16);
  color: #ffffff;
  font-size: 15px;
  cursor: pointer;
`

const LetterDisplay = styled.div`
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
`

const LetterBadge = styled.span<{ collected: boolean; isNext: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  height: 26px;
  padding: 0 4px;
  border-radius: 6px;
  font-weight: 800;
  font-size: 14px;
  background: ${props =>
    props.collected
      ? 'linear-gradient(135deg, #34d399, #00f0ff)'
      : props.isNext
      ? 'rgba(251, 191, 36, 0.25)'
      : 'rgba(30, 41, 59, 0.8)'};
  color: ${props => (props.collected ? '#0a0a0a' : props.isNext ? '#fde047' : '#94a3b8')};
  border: 2px solid ${props => (props.collected ? '#34d399' : props.isNext ? '#fbbf24' : '#475569')};
  transition: all 0.25s ease;
`

const MiddleSection = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`

const LevelBadge = styled.div<{ accent: string }>`
  font-size: 17px;
  font-weight: 800;
  color: ${props => props.accent};
  text-shadow: 0 0 10px ${props => props.accent};
  display: flex;
  flex-direction: column;
  align-items: center;
`

const WorldLabel = styled.span`
  font-size: 11px;
  color: #cbd5e1;
  font-weight: 600;
`

const ShieldHeaderButton = styled.button<{ status: 'ready' | 'active' | 'cooldown' }>`
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
  border: 2px solid
    ${props =>
      props.status === 'active'
        ? '#f472b6'
        : props.status === 'ready'
        ? '#38bdf8'
        : '#475569'};
  background: ${props =>
    props.status === 'active'
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.45), rgba(244, 114, 182, 0.45))'
      : props.status === 'ready'
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.28), rgba(192, 132, 252, 0.28))'
      : 'rgba(15, 23, 42, 0.65)'};
  color: ${props => (props.status === 'cooldown' ? '#94a3b8' : '#ffffff')};
  cursor: ${props => (props.status === 'ready' ? 'pointer' : 'default')};
  box-shadow: ${props =>
    props.status === 'ready'
      ? '0 0 12px rgba(56, 189, 248, 0.45)'
      : props.status === 'active'
      ? '0 0 14px rgba(244, 114, 182, 0.6)'
      : 'none'};
  white-space: nowrap;
`

const IconButton = styled.button<{ active?: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 18px;
  background: ${props =>
    props.active
      ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.35), rgba(255, 0, 255, 0.35))'
      : 'rgba(26, 26, 46, 0.85)'};
  border: 2px solid ${props => (props.active ? '#00f0ff' : '#64748b')};
  color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`

const GameContainer = styled.div<{
  borderColor: string
  glowColor: string
  shaking: boolean
}>`
  position: relative;
  display: inline-block;
  border: 3px solid ${props => props.borderColor};
  border-radius: 10px;
  box-shadow: 0 0 28px ${props => props.glowColor};
  background-color: #0a0a0a;
  touch-action: none;
  ${props =>
    props.shaking &&
    css`
      animation: ${shakeAnim} 0.4s ease-in-out;
      border-color: #ef4444;
      box-shadow: 0 0 36px rgba(239, 68, 68, 0.85);
    `}
`

const Instruction = styled.div`
  margin-top: 8px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #fde047;
  text-shadow: 0 0 8px rgba(253, 224, 71, 0.4);
  max-width: 720px;
  min-height: 22px;
`

const PRAISE_WORDS = ['Super!', 'Klasse!', 'Молодец!', 'Ура!', 'Toll!']

interface GameBoardProps {
  playerName: string
  gameMode: GameMode
  heroSkin: HeroSkin
  dpadSide: 'right' | 'left'
  totalStars: number
  onToggleDpadSide: () => void
  onLevelWin: (mode: GameMode, level: number, stars: number) => void
  onRestart: () => void
}

function createLevelState(level: number, mode: GameMode, playerName: string) {
  const config = getLevelConfig(level)
  const challenge = buildLevelChallenge(mode, level, playerName)
  const firstMathProblem = challenge.mathProblems?.[0]
  const labyrinth = generateLabyrinth(
    config.mazeSize,
    config.mazeSize,
    challenge.targetWord || playerName,
    config.safeRoomCount,
    config.enemyCount,
    {
      ordered: challenge.ordered,
      mathProblem: firstMathProblem,
    }
  )
  return { config, challenge, labyrinth }
}

function GameBoard({
  playerName,
  gameMode,
  heroSkin,
  dpadSide,
  totalStars,
  onToggleDpadSide,
  onLevelWin,
  onRestart,
}: GameBoardProps) {
  const [currentLevel, setCurrentLevel] = useState(1)
  const initialSetupRef = useRef<ReturnType<typeof createLevelState> | null>(null)
  if (!initialSetupRef.current) {
    initialSetupRef.current = createLevelState(1, gameMode, playerName)
  }

  const [challenge, setChallenge] = useState<LevelChallenge>(initialSetupRef.current.challenge)
  const [mathIndex, setMathIndex] = useState(0)
  const [mathSolvedCount, setMathSolvedCount] = useState(0)
  const [labyrinth, setLabyrinth] = useState<LabyrinthType>(initialSetupRef.current.labyrinth)
  const [heroPosition, setHeroPosition] = useState<Position>(initialSetupRef.current.labyrinth.start)
  const [heroDirection, setHeroDirection] = useState<Direction>('right')
  const [stepToggle, setStepToggle] = useState(false)
  const [heroTrail, setHeroTrail] = useState<Position[]>([])
  const [isGameActive, setIsGameActive] = useState(true)
  const [hasWon, setHasWon] = useState(false)
  const [completionTime, setCompletionTime] = useState(0)
  const [earnedStars, setEarnedStars] = useState(3)
  const [mistakes, setMistakes] = useState(0)
  const [dragonHits, setDragonHits] = useState(0)
  const [letters, setLetters] = useState<Letter[]>(initialSetupRef.current.labyrinth.letters)
  const [enemies, setEnemies] = useState<Enemy[]>(initialSetupRef.current.labyrinth.enemies)
  const [unicorn, setUnicorn] = useState<UnicornType | null>(initialSetupRef.current.labyrinth.unicorn)
  const [isRespawning, setIsRespawning] = useState(false)
  const [isShaking, setIsShaking] = useState(false)
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  const [magicSparklesPosition, setMagicSparklesPosition] = useState<Position | null>(null)
  const [bursts, setBursts] = useState<BurstEvent[]>([])
  const [wrongTileId, setWrongTileId] = useState<string | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => detectTouchDevice())
  const [bubbleShield, setBubbleShield] = useState<BubbleShieldState>(() => createInitialBubbleShield())
  const [nowTick, setNowTick] = useState<number>(() => Date.now())
  const [projectiles, setProjectiles] = useState<Projectile[]>([])
  const [heroFrozenUntil, setHeroFrozenUntil] = useState<number>(0)
  const [companionFrozenUntil, setCompanionFrozenUntil] = useState<number>(0)

  const levelConfig = getLevelConfig(currentLevel)
  const palette = WORLD_THEMES[levelConfig.worldTheme]

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  }))

  useEffect(() => {
    const handleResize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const cellSize = computeCellSize(viewport.width, viewport.height, levelConfig.mazeSize, showTouchPad)

  const enemyIntervalRef = useRef<number | null>(null)
  const burstIdRef = useRef(0)
  const companionShotCountRef = useRef(0)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const spawnBurst = useCallback(
    (position: Position, text: string, color: string) => {
      burstIdRef.current += 1
      const id = burstIdRef.current
      setBursts(prev => [...prev, { id, position, text, color, colors: palette.particleColors }])
    },
    [palette.particleColors]
  )

  const removeBurst = useCallback((id: number) => {
    setBursts(prev => prev.filter(b => b.id !== id))
  }, [])

  const showTempFeedback = useCallback((msg: string) => {
    setFeedbackBanner(msg)
    window.setTimeout(() => {
      setFeedbackBanner(prev => (prev === msg ? null : prev))
    }, 1800)
  }, [])

  // Speak word automatically when starting a German/Russian/Bilingual level
  useEffect(() => {
    if (challenge.speechText && challenge.speechLang) {
      const t = window.setTimeout(() => {
        speakWord(challenge.speechText!, challenge.speechLang!)
      }, 350)
      return () => window.clearTimeout(t)
    }
  }, [challenge])

  // Start background music per level
  useEffect(() => {
    soundSystem.stopBackgroundMusic()
    soundSystem.startBackgroundMusic(currentLevel)
    setIsMusicPlaying(!soundSystem.getMuted())
    return () => {
      soundSystem.stopBackgroundMusic()
    }
  }, [currentLevel])

  // Bubble shield 1-second timer tick (60s active -> 180s recharge -> ready)
  useEffect(() => {
    if (!isGameActive || hasWon || bubbleShield.status === 'ready') return
    const timer = window.setInterval(() => {
      setBubbleShield(prev => tickBubbleShield(prev, 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isGameActive, hasWon, bubbleShield.status])

  const handleActivateBubble = useCallback(() => {
    if (!isGameActive || hasWon || isRespawning || bubbleShield.status !== 'ready') return
    soundSystem.unlockAudio()
    soundSystem.playBubbleSound()
    setBubbleShield(prev => activateBubbleShield(prev))
    spawnBurst(heroPosition, '🫧 Пузырь-щит!', '#38bdf8')
    showTempFeedback('🫧 Защитный пузырь включён на 1 минуту!')
  }, [isGameActive, hasWon, isRespawning, bubbleShield.status, heroPosition, spawnBurst, showTempFeedback])

  const companionConfig = getCompanionForLevel(currentLevel)
  const companionPos = computeCompanionPosition(heroPosition, heroDirection, labyrinth.maze)
  const companion = { ...companionPos, config: companionConfig }

  const isHeroFrozen = heroFrozenUntil > nowTick
  const isCompanionFrozen = companionFrozenUntil > nowTick

  // Companion freezes nearby dragons (unless companion itself is frozen)!
  useEffect(() => {
    if (!isGameActive || isRespawning || hasWon || enemies.length === 0 || isCompanionFrozen) return
    const now = Date.now()
    const { updatedEnemies, newlyFrozen } = applyCompanionFreeze(companionPos, enemies, now)
    if (newlyFrozen.length > 0) {
      setEnemies(updatedEnemies)
      setNowTick(now)
      soundSystem.playFreezeSound()
      newlyFrozen.forEach(dragon => {
        spawnBurst(dragon, `${companionConfig.emoji} ${companionConfig.catchphrase}`, '#7dd3fc')
      })
      showTempFeedback(`${companionConfig.emoji} ${companionConfig.name} заморозил монстра!`)
    }
  }, [
    companionPos.x,
    companionPos.y,
    enemies,
    isGameActive,
    isRespawning,
    hasWon,
    isCompanionFrozen,
    companionConfig,
    spawnBurst,
    showTempFeedback,
  ])

  // Periodic tick to update frozen ice visual when dragons, hero, or companion thaw
  useEffect(() => {
    if (!isGameActive) return
    const hasAnyFrozen =
      enemies.some(e => isEnemyFrozen(e, nowTick)) ||
      heroFrozenUntil > nowTick ||
      companionFrozenUntil > nowTick
    if (!hasAnyFrozen) return
    const t = window.setInterval(() => setNowTick(Date.now()), 350)
    return () => window.clearInterval(t)
  }, [isGameActive, enemies, nowTick, heroFrozenUntil, companionFrozenUntil])

  // Ranged monsters shoot fireballs (dragons) and frost bolts (ice monsters)
  useEffect(() => {
    if (!isGameActive || isRespawning || hasWon || enemies.length === 0) return
    const shootInterval = window.setInterval(() => {
      const now = Date.now()
      const newlySpawned = spawnEnemyProjectiles(enemies, labyrinth.maze, now)
      if (newlySpawned.length > 0) {
        setProjectiles(prev => [...prev.slice(-14), ...newlySpawned])
      }
    }, 2600)
    return () => window.clearInterval(shootInterval)
  }, [isGameActive, isRespawning, hasWon, enemies, labyrinth.maze])

  // Evolving human companion shoots friendly ice/fire projectiles starting from Level 3 (Tier 2+)
  useEffect(() => {
    if (
      !isGameActive ||
      isRespawning ||
      hasWon ||
      isCompanionFrozen ||
      companionConfig.shootIntervalMs <= 0
    ) {
      return
    }
    const timer = window.setInterval(() => {
      const now = Date.now()
      const shot = spawnCompanionProjectile(
        companionPos,
        heroDirection,
        companionConfig,
        labyrinth.maze,
        now,
        companionShotCountRef.current++
      )
      if (shot) {
        setProjectiles(prev => [...prev.slice(-14), shot])
      }
    }, companionConfig.shootIntervalMs)
    return () => window.clearInterval(timer)
  }, [
    isGameActive,
    isRespawning,
    hasWon,
    isCompanionFrozen,
    companionConfig,
    companionPos.x,
    companionPos.y,
    heroDirection,
    labyrinth.maze,
  ])

  // Advance active projectiles smoothly down corridors
  useEffect(() => {
    if (!isGameActive || isRespawning || hasWon || projectiles.length === 0) return
    const moveProjInterval = window.setInterval(() => {
      setProjectiles(prev => advanceProjectiles(prev, labyrinth.maze))
    }, 260)
    return () => window.clearInterval(moveProjInterval)
  }, [isGameActive, isRespawning, hasWon, projectiles.length, labyrinth.maze])

  // Enemy movement
  useEffect(() => {
    if (!isGameActive || enemies.length === 0 || isRespawning) {
      if (enemyIntervalRef.current) {
        clearInterval(enemyIntervalRef.current)
        enemyIntervalRef.current = null
      }
      return
    }

    enemyIntervalRef.current = window.setInterval(() => {
      const now = Date.now()
      setNowTick(now)
      setEnemies(prevEnemies => prevEnemies.map(enemy => moveEnemy(enemy, labyrinth.maze, now)))
    }, levelConfig.enemySpeed)

    return () => {
      if (enemyIntervalRef.current) {
        clearInterval(enemyIntervalRef.current)
      }
    }
  }, [isGameActive, enemies.length, labyrinth.maze, levelConfig.enemySpeed, isRespawning])

  // Unicorn movement
  useEffect(() => {
    if (!isGameActive || !unicorn || isRespawning) return

    const unicornInterval = window.setInterval(() => {
      setUnicorn(prevUnicorn => {
        if (!prevUnicorn) return null
        return moveUnicorn(prevUnicorn, labyrinth.maze, labyrinth.safeRooms, heroPosition)
      })
    }, 800)

    return () => clearInterval(unicornInterval)
  }, [isGameActive, unicorn, labyrinth.maze, labyrinth.safeRooms, heroPosition, isRespawning])

  // Unicorn protects hero from dragons
  useEffect(() => {
    if (!unicorn || enemies.length === 0) return

    const touchedDragonIndex = enemies.findIndex(
      enemy => enemy.x === unicorn.x && enemy.y === unicorn.y
    )

    if (touchedDragonIndex !== -1) {
      setMagicSparklesPosition(unicorn)
      soundSystem.playUnicornMagicSound()
      spawnBurst(unicorn, '🦄 Магия!', '#ff69b4')
      setEnemies(prevEnemies => prevEnemies.filter((_, index) => index !== touchedDragonIndex))
    }
  }, [enemies, unicorn, spawnBurst])

  const handleDragonCaught = useCallback(() => {
    setIsRespawning(true)
    setIsGameActive(false)
    setIsShaking(true)
    setDragonHits(prev => prev + 1)
    soundSystem.playDragonCatchSound()

    window.setTimeout(() => {
      setIsShaking(false)
      setHeroPosition(labyrinth.start)
      setHeroTrail([])
      setProjectiles([])
      setHeroFrozenUntil(0)
      setCompanionFrozenUntil(0)
      setIsRespawning(false)
      setIsGameActive(true)
    }, 550)
  }, [labyrinth.start])

  // Resolve fire & ice projectile hits on hero, companion, and monsters
  useEffect(() => {
    if (!isGameActive || isRespawning || hasWon || projectiles.length === 0) return

    const now = Date.now()
    const protectedHero = isInSafeRoom(heroPosition, labyrinth.safeRooms) || isBubbleActive(bubbleShield)
    const res = resolveProjectileHits(
      projectiles,
      heroPosition,
      companionPos,
      protectedHero,
      enemies,
      now,
      companionConfig.reflectsIce
    )

    if (res.remainingProjectiles.length !== projectiles.length) {
      setProjectiles(res.remainingProjectiles)
    }

    if (res.defeatedByCompanionFire.length > 0 || res.frozenByCompanionShot.length > 0) {
      setEnemies(res.updatedEnemies)
      setNowTick(now)
    }

    if (res.defeatedByCompanionFire.length > 0) {
      soundSystem.playUnicornMagicSound()
      res.defeatedByCompanionFire.forEach(m => {
        spawnBurst(m, '🔥 Побеждён!', '#f97316')
      })
      showTempFeedback(`${companionConfig.name} сжёг монстра огненным шаром! 🔥`)
    }

    if (res.frozenByCompanionShot.length > 0) {
      soundSystem.playFreezeSound()
      res.frozenByCompanionShot.forEach(m => {
        spawnBurst(m, '❄️ Попал!', '#7dd3fc')
      })
    }

    if (res.heroBlockedWithShield) {
      spawnBurst(heroPosition, '🫧 Отбито!', '#38bdf8')
    }
    if (res.companionBlockedFire) {
      spawnBurst(companionPos, '🛡️ Блок!', '#fbbf24')
    }
    if (res.companionReflectedIce) {
      spawnBurst(companionPos, '👑 Отразил!', '#fde047')
    }
    if (res.heroHitByIce) {
      setHeroFrozenUntil(now + HERO_FREEZE_DURATION_MS)
      setCompanionFrozenUntil(now + HERO_FREEZE_DURATION_MS)
      setNowTick(now)
      soundSystem.playFreezeSound()
      spawnBurst(heroPosition, '❄️ Заморожены!', '#7dd3fc')
      showTempFeedback('❄️ Ледяной шар! Герой и защитник замёрзли на 3 сек!')
    } else if (res.companionHitByIce) {
      setCompanionFrozenUntil(now + HERO_FREEZE_DURATION_MS)
      setNowTick(now)
      soundSystem.playFreezeSound()
      spawnBurst(companionPos, '🧊 Замёрз!', '#7dd3fc')
      showTempFeedback(`🧊 ${companionConfig.name} замёрз на 3 сек!`)
    }
    if (res.heroHitByFire) {
      spawnBurst(heroPosition, '🔥 Ой!', '#f97316')
      handleDragonCaught()
    }
  }, [
    projectiles,
    heroPosition,
    companionPos.x,
    companionPos.y,
    enemies,
    isGameActive,
    isRespawning,
    hasWon,
    labyrinth.safeRooms,
    bubbleShield,
    companionConfig,
    spawnBurst,
    showTempFeedback,
    handleDragonCaught,
  ])

  // Dragon collision & unicorn touch
  useEffect(() => {
    if (!isGameActive || isRespawning || hasWon) return

    if (unicorn && heroPosition.x === unicorn.x && heroPosition.y === unicorn.y) {
      setMagicSparklesPosition(heroPosition)
      soundSystem.playUnicornMagicSound()
    }

    if (isInSafeRoom(heroPosition, labyrinth.safeRooms) || isBubbleActive(bubbleShield)) {
      return
    }

    if (checkDragonCollision(heroPosition, enemies, Date.now())) {
      handleDragonCaught()
    }
  }, [heroPosition, enemies, isGameActive, labyrinth.safeRooms, unicorn, isRespawning, hasWon, bubbleShield, handleDragonCaught])

  const isMathMode = gameMode === 'math'
  const totalMathProblems = challenge.mathProblems?.length || 0
  const allChallengeDone = isMathMode ? mathSolvedCount >= totalMathProblems : canFinish(letters)

  const handleMoveDirection = useCallback(
    (direction: Direction) => {
      if (!isGameActive || hasWon || isRespawning || isHeroFrozen) return
      soundSystem.unlockAudio()

      const newPosition = moveHero(heroPosition, direction, labyrinth)
      setHeroDirection(direction)

      if (!newPosition) return

      setHeroPosition(newPosition)
      setStepToggle(prev => !prev)
      setHeroTrail(prev => [...prev.slice(-7), heroPosition])

      let updatedLetters = letters
      let readyToFinish = allChallengeDone

      const result = evaluateCollectibleStep(newPosition, letters, challenge.ordered)

      if (result.status === 'collected') {
        soundSystem.playCollectSound()
        const praise = PRAISE_WORDS[(newPosition.x + newPosition.y) % PRAISE_WORDS.length]

        if (isMathMode && challenge.mathProblems) {
          const nextSolved = mathSolvedCount + 1
          setMathSolvedCount(nextSolved)
          spawnBurst(newPosition, `${result.letter.char} ✓ ${praise}`, '#34d399')

          if (nextSolved < totalMathProblems) {
            const nextProblem = challenge.mathProblems[nextSolved]
            setMathIndex(nextSolved)
            const nextTiles = spawnMathCollectibles(
              labyrinth.maze,
              nextProblem,
              labyrinth.start,
              labyrinth.finish,
              labyrinth.safeRooms,
              newPosition
            )
            setLetters(nextTiles)
            updatedLetters = nextTiles
            readyToFinish = false
          } else {
            setLetters(result.updatedLetters)
            updatedLetters = result.updatedLetters
            readyToFinish = true
            showTempFeedback('🎉 Все примеры решены! Беги к финишу 🏁')
          }
        } else {
          setLetters(result.updatedLetters)
          updatedLetters = result.updatedLetters
          spawnBurst(newPosition, `${result.letter.char} ✨`, palette.accentPrimary)
          readyToFinish = canFinish(updatedLetters)
          if (readyToFinish) {
            if (challenge.speechText && challenge.speechLang) {
              speakWord(challenge.speechText, challenge.speechLang)
            }
            showTempFeedback('🎉 Отлично! Все буквы собраны — беги к финишу 🏁')
          }
        }
      } else if (result.status === 'wrong_order') {
        soundSystem.playWrongSound()
        setMistakes(prev => prev + 1)
        setWrongTileId(result.letter.id)
        showTempFeedback(`Сначала найди букву «${result.expectedChar}»!`)
        window.setTimeout(() => setWrongTileId(null), 500)
      } else if (result.status === 'wrong_answer') {
        soundSystem.playWrongSound()
        setMistakes(prev => prev + 1)
        setWrongTileId(result.letter.id)
        showTempFeedback(`Число ${result.letter.char} не подходит — попробуй другое!`)
        window.setTimeout(() => setWrongTileId(null), 500)
      }

      if (checkWin(newPosition, labyrinth.finish, updatedLetters, readyToFinish)) {
        const stars = calculateStars(completionTime, mistakes, dragonHits)
        setEarnedStars(stars)
        onLevelWin(gameMode, currentLevel, stars)
        soundSystem.playCelebrationMusic()
        soundSystem.playWinSound()
        setHasWon(true)
        setIsGameActive(false)
      }
    },
    [
      isGameActive,
      hasWon,
      isRespawning,
      isHeroFrozen,
      heroPosition,
      labyrinth,
      letters,
      allChallengeDone,
      challenge,
      isMathMode,
      mathSolvedCount,
      totalMathProblems,
      spawnBurst,
      palette.accentPrimary,
      showTempFeedback,
      completionTime,
      mistakes,
      dragonHits,
      onLevelWin,
      gameMode,
      currentLevel,
    ]
  )

  // Keyboard listener (Arrows + WASD + Space for Bubble Shield)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        handleActivateBubble()
        return
      }
      const dir = getDirectionFromKey(e.key)
      if (dir) {
        e.preventDefault()
        handleMoveDirection(dir)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleMoveDirection, handleActivateBubble])

  // Swipe gesture support on the game board
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - touchStartRef.current.x
    const dy = touch.clientY - touchStartRef.current.y
    touchStartRef.current = null

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    if (Math.abs(dx) > Math.abs(dy)) {
      handleMoveDirection(dx > 0 ? 'right' : 'left')
    } else {
      handleMoveDirection(dy > 0 ? 'down' : 'up')
    }
  }

  const loadLevel = (targetLevel: number) => {
    const setup = createLevelState(targetLevel, gameMode, playerName)
    setCurrentLevel(targetLevel)
    setChallenge(setup.challenge)
    setMathIndex(0)
    setMathSolvedCount(0)
    setLabyrinth(setup.labyrinth)
    setHeroPosition(setup.labyrinth.start)
    setHeroTrail([])
    setLetters(setup.labyrinth.letters)
    setEnemies(setup.labyrinth.enemies)
    setUnicorn(setup.labyrinth.unicorn)
    setIsGameActive(true)
    setHasWon(false)
    setCompletionTime(0)
    setMistakes(0)
    setDragonHits(0)
    setIsRespawning(false)
    setFeedbackBanner(null)
    setBubbleShield(createInitialBubbleShield())
    setProjectiles([])
    setHeroFrozenUntil(0)
    setCompanionFrozenUntil(0)
  }

  const handleNextLevel = () => {
    if (currentLevel + 1 > MAX_LEVEL) {
      onRestart()
      return
    }
    loadLevel(currentLevel + 1)
  }

  const toggleMusic = () => {
    soundSystem.unlockAudio()
    const muted = soundSystem.toggleMute(currentLevel)
    setIsMusicPlaying(!muted)
  }

  const orderedLetters = challenge.ordered
    ? [...letters].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    : letters

  const nextExpectedChar = challenge.ordered ? getNextExpectedChar(letters) : null
  const currentMathProblem = challenge.mathProblems?.[mathIndex]
  const heroInSafeRoom = isInSafeRoom(heroPosition, labyrinth.safeRooms)

  const summaryText = isMathMode
    ? `Ты решила все ${totalMathProblems} примера на уровне ${currentLevel}!`
    : challenge.targetWord
    ? `Слово «${challenge.targetWord}» собрано! Уровень ${currentLevel} пройден!`
    : `Уровень ${currentLevel} пройден!`

  return (
    <BoardContainer bgGradient={palette.bgGradient}>
      <Header borderColor={palette.accentPrimary} headerBg={palette.headerBg}>
        <ChallengeBox>
          <PromptRow>
            {isMathMode && currentMathProblem ? (
              <>
                <MathEquation>
                  {allChallengeDone ? '✓ Готово!' : currentMathProblem.prompt}
                </MathEquation>
                <span style={{ fontSize: '14px', color: '#94a3b8' }}>
                  ({mathSolvedCount}/{totalMathProblems})
                </span>
              </>
            ) : (
              <>
                <span>{challenge.displayPrompt}</span>
                {challenge.speechText && challenge.speechLang && (
                  <SpeakButton
                    type="button"
                    onClick={() => speakWord(challenge.speechText!, challenge.speechLang!)}
                    title="Послушать слово"
                  >
                    🔊
                  </SpeakButton>
                )}
              </>
            )}
          </PromptRow>

          {!isMathMode && (
            <LetterDisplay>
              {orderedLetters.map((letter, idx) => {
                const isNext =
                  challenge.ordered &&
                  !letter.collected &&
                  orderedLetters.findIndex(l => !l.collected) === idx
                // In bilingual mode, hide uncollected letters as '?' to test spelling!
                const displayChar =
                  gameMode === 'bilingual' && !letter.collected ? '?' : letter.char
                return (
                  <LetterBadge key={letter.id} collected={letter.collected} isNext={isNext}>
                    {displayChar}
                  </LetterBadge>
                )
              })}
            </LetterDisplay>
          )}
        </ChallengeBox>

        <MiddleSection>
          <LevelBadge accent={palette.accentSecondary}>
            <span>УРОВЕНЬ {currentLevel}</span>
            <WorldLabel>
              {palette.emoji} {palette.name}
            </WorldLabel>
          </LevelBadge>
          <ShieldHeaderButton
            type="button"
            status={bubbleShield.status}
            onClick={handleActivateBubble}
            disabled={bubbleShield.status !== 'ready'}
            title="Защитный пузырь на 1 минуту (перезарядка 3 минуты, клавиша Пробел)"
          >
            {bubbleShield.status === 'ready'
              ? '🫧 Щит'
              : bubbleShield.status === 'active'
              ? `🫧 ${formatShieldTimer(bubbleShield.remainingSeconds)}`
              : `⏳ ${formatShieldTimer(bubbleShield.remainingSeconds)}`}
          </ShieldHeaderButton>
          <IconButton
            type="button"
            active={isMusicPlaying}
            onClick={toggleMusic}
            title={isMusicPlaying ? 'Выключить музыку' : 'Включить музыку'}
          >
            {isMusicPlaying ? '🎵' : '🔇'}
          </IconButton>
          <IconButton
            type="button"
            active={showTouchPad}
            onClick={() => setShowTouchPad(prev => !prev)}
            title="Кнопки управления на экране"
          >
            🎮
          </IconButton>
          <IconButton type="button" onClick={onRestart} title="Главное меню">
            🏠
          </IconButton>
        </MiddleSection>

        <Timer isActive={isGameActive && !isRespawning} onTimeUpdate={setCompletionTime} />
      </Header>

      <GameContainer
        borderColor={palette.boardBorder}
        glowColor={palette.boardGlow}
        shaking={isShaking}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <Labyrinth
          maze={labyrinth.maze}
          start={labyrinth.start}
          finish={labyrinth.finish}
          letters={letters}
          safeRooms={labyrinth.safeRooms}
          canFinish={allChallengeDone}
          cellSize={cellSize}
          palette={palette}
          nextExpectedChar={gameMode === 'bilingual' ? null : nextExpectedChar}
          wrongTileId={wrongTileId}
          heroTrail={heroTrail}
        />
        <Hero
          position={heroPosition}
          cellSize={cellSize}
          direction={heroDirection}
          skin={heroSkin}
          stepToggle={stepToggle}
          hasBubbleShield={isBubbleActive(bubbleShield)}
          isFrozen={isHeroFrozen}
        />
        <Companion
          companion={companion}
          cellSize={cellSize}
          direction={heroDirection}
          isFrozen={isCompanionFrozen}
        />
        {enemies.map(enemy => (
          <Dragon
            key={enemy.id}
            enemy={enemy}
            cellSize={cellSize}
            isFrozen={isEnemyFrozen(enemy, nowTick)}
          />
        ))}
        {projectiles.map(proj => (
          <ProjectileSprite key={proj.id} projectile={proj} cellSize={cellSize} />
        ))}
        {unicorn && <Unicorn unicorn={unicorn} cellSize={cellSize} />}
        {magicSparklesPosition && (
          <MagicSparkles
            position={magicSparklesPosition}
            cellSize={cellSize}
            onComplete={() => setMagicSparklesPosition(null)}
          />
        )}
        {bursts.map(burst => (
          <ParticleBurst key={burst.id} burst={burst} cellSize={cellSize} onDone={removeBurst} />
        ))}
      </GameContainer>

      <Instruction>
        {isRespawning && '⚠️ Дракон поймал! Возвращаемся на старт...'}
        {!isRespawning && feedbackBanner && feedbackBanner}
        {!isRespawning && !feedbackBanner && !allChallengeDone && (challenge.hintText || 'Собери все цели!')}
        {!isRespawning && !feedbackBanner && allChallengeDone && '✅ Всё собрано! Беги к финишу 🏁'}
        {!isRespawning && !feedbackBanner && ` • Защитник: ${companionConfig.name} (${companionConfig.abilitySummary})`}
        {!isRespawning && isBubbleActive(bubbleShield) && ' • 🫧 Пузырь защищает!'}
        {!isRespawning && heroInSafeRoom && enemies.length > 0 && ' • 🏠 Ты в домике!'}
      </Instruction>

      {showTouchPad && (
        <TouchControls
          onMove={handleMoveDirection}
          side={dpadSide}
          onToggleSide={onToggleDpadSide}
          bubbleShield={bubbleShield}
          onActivateBubble={handleActivateBubble}
          disabled={!isGameActive || hasWon || isRespawning}
        />
      )}

      {hasWon && (
        <WinModal
          playerName={playerName}
          completionTime={completionTime}
          starsEarned={earnedStars}
          totalStars={totalStars}
          summaryText={summaryText}
          onPlayAgain={() => loadLevel(currentLevel)}
          onMainMenu={onRestart}
          onNextLevel={currentLevel < MAX_LEVEL ? handleNextLevel : undefined}
          currentLevel={currentLevel}
          maxLevel={MAX_LEVEL}
        />
      )}
    </BoardContainer>
  )
}

export default GameBoard
