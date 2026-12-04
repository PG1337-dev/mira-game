import styled, { keyframes, css } from 'styled-components'
import { Position, Letter, SafeRoom } from '../types/game.types'
import { WorldThemePalette } from '../styles/worldThemes'

const pulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 12px currentColor, inset 0 0 8px currentColor;
  }
  50% {
    box-shadow: 0 0 26px currentColor, inset 0 0 16px currentColor;
  }
`

const letterFloat = keyframes`
  0%, 100% {
    transform: translateY(0px) scale(1);
  }
  50% {
    transform: translateY(-3px) scale(1.08);
  }
`

const wobble = keyframes`
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
`

const LabyrinthContainer = styled.div<{ bg: string }>`
  display: flex;
  flex-direction: column;
  background-color: ${props => props.bg};
`

const LabyrinthRow = styled.div`
  display: flex;
`

const Cell = styled.div<{
  cellSize: number
  isWall: boolean
  isStart: boolean
  isFinish: boolean
  isSafeRoom: boolean
  canFinish: boolean
  trailOpacity: number
  palette: WorldThemePalette
}>`
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  border: 1px solid ${props => (props.isWall ? props.palette.wallBorder : props.palette.gridLine)};
  position: relative;
  box-sizing: border-box;

  ${props =>
    props.isWall &&
    css`
      background: ${props.palette.wallBg};
      box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.75);
    `}

  ${props =>
    !props.isWall &&
    !props.isStart &&
    !props.isFinish &&
    !props.isSafeRoom &&
    css`
      background-color: ${props.palette.pathBg};
    `}

  ${props =>
    props.trailOpacity > 0 &&
    !props.isWall &&
    !props.isStart &&
    !props.isFinish &&
    !props.isSafeRoom &&
    css`
      background-image: radial-gradient(
        circle,
        ${props.palette.trailColor} 0%,
        transparent 72%
      );
    `}

  ${props =>
    props.isStart &&
    css`
      background: radial-gradient(circle, #00ff66, ${props.palette.pathBg});
      box-shadow: 0 0 12px rgba(0, 255, 102, 0.6), inset 0 0 8px rgba(0, 255, 102, 0.4);
    `}

  ${props =>
    props.isSafeRoom &&
    css`
      background: radial-gradient(circle, #00ff41, #0a4d0a);
      box-shadow: 0 0 10px rgba(0, 255, 65, 0.5), inset 0 0 8px rgba(0, 255, 65, 0.3);
      border: 2px solid #00ff41;
    `}

  ${props =>
    props.isFinish &&
    css`
      background: radial-gradient(
        circle,
        ${props.canFinish ? props.palette.finishColor : '#283044'},
        ${props.palette.pathBg}
      );
      color: ${props.canFinish ? props.palette.finishColor : '#8892b0'};
      animation: ${props.canFinish ? css`${pulse} 1.8s ease-in-out infinite` : 'none'};
      opacity: ${props.canFinish ? 1 : 0.55};
    `}
`

const CollectibleOverlay = styled.div<{
  collected: boolean
  isHighlighted: boolean
  isWrong: boolean
  isMath: boolean
  cellSize: number
  accentColor: string
}>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${props =>
    props.isMath
      ? Math.max(11, Math.round(props.cellSize * 0.42))
      : Math.max(13, Math.round(props.cellSize * 0.58))}px;
  font-weight: 800;
  color: ${props =>
    props.collected
      ? '#64748b'
      : props.isWrong
      ? '#ff6600'
      : props.isHighlighted
      ? '#fde047'
      : props.accentColor};
  text-shadow: ${props =>
    props.collected
      ? 'none'
      : props.isWrong
      ? '0 0 10px #ff6600'
      : props.isHighlighted
      ? '0 0 12px #fde047, 0 0 22px #f59e0b'
      : `0 0 10px ${props.accentColor}`};
  animation: ${props =>
    props.isWrong
      ? css`${wobble} 0.35s ease-in-out`
      : !props.collected
      ? css`${letterFloat} 2s ease-in-out infinite`
      : 'none'};
  opacity: ${props => (props.collected ? 0.25 : 1)};
  pointer-events: none;
  z-index: 6;
  text-decoration: ${props => (props.collected ? 'line-through' : 'none')};
`

const MathCrystal = styled.span<{ isWrong: boolean; cellSize: number }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: ${props => Math.round(props.cellSize * 0.78)}px;
  height: ${props => Math.round(props.cellSize * 0.72)}px;
  padding: 0 2px;
  border-radius: 8px;
  background: ${props =>
    props.isWrong
      ? 'rgba(255, 102, 0, 0.35)'
      : 'linear-gradient(135deg, rgba(0, 240, 255, 0.28), rgba(255, 0, 255, 0.28))'};
  border: 1.5px solid ${props => (props.isWrong ? '#ff6600' : 'rgba(255, 255, 255, 0.65)')};
  box-shadow: 0 0 10px ${props => (props.isWrong ? 'rgba(255, 102, 0, 0.7)' : 'rgba(0, 240, 255, 0.45)')};
  color: #ffffff;
`

const IconOverlay = styled.div<{ cellSize: number }>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${props => Math.max(12, Math.round(props.cellSize * 0.56))}px;
  pointer-events: none;
  z-index: 4;
`

interface LabyrinthProps {
  maze: number[][]
  start: Position
  finish: Position
  letters: Letter[]
  safeRooms: SafeRoom[]
  canFinish: boolean
  cellSize: number
  palette: WorldThemePalette
  nextExpectedChar?: string | null
  wrongTileId?: string | null
  heroTrail?: Position[]
}

function Labyrinth({
  maze,
  start,
  finish,
  letters,
  safeRooms,
  canFinish,
  cellSize,
  palette,
  nextExpectedChar,
  wrongTileId,
  heroTrail = [],
}: LabyrinthProps) {
  const letterMap = new Map<string, Letter>()
  letters.forEach(letter => {
    letterMap.set(`${letter.x},${letter.y}`, letter)
  })

  const safeRoomMap = new Map<string, SafeRoom>()
  safeRooms.forEach(room => {
    safeRoomMap.set(`${room.x},${room.y}`, room)
  })

  const trailSet = new Set<string>(heroTrail.map(p => `${p.x},${p.y}`))

  return (
    <LabyrinthContainer bg={palette.pathBg}>
      {maze.map((row, rowIndex) => (
        <LabyrinthRow key={rowIndex}>
          {row.map((cell, colIndex) => {
            const key = `${colIndex},${rowIndex}`
            const isStart = start.x === colIndex && start.y === rowIndex
            const isFinish = finish.x === colIndex && finish.y === rowIndex
            const isWall = cell === 1
            const letter = letterMap.get(key)
            const isSafeRoom = safeRoomMap.has(key)
            const isMath = Boolean(letter && typeof letter.isCorrect === 'boolean')
            const isHighlighted = Boolean(
              letter && !letter.collected && nextExpectedChar && letter.char === nextExpectedChar
            )
            const isWrong = Boolean(letter && wrongTileId === letter.id)

            return (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                cellSize={cellSize}
                isWall={isWall}
                isStart={isStart}
                isFinish={isFinish}
                isSafeRoom={isSafeRoom}
                canFinish={canFinish}
                trailOpacity={trailSet.has(key) ? 1 : 0}
                palette={palette}
              >
                {isSafeRoom && <IconOverlay cellSize={cellSize}>🏠</IconOverlay>}
                {isFinish && <IconOverlay cellSize={cellSize}>{canFinish ? '🏁' : '🔒'}</IconOverlay>}
                {letter && (
                  <CollectibleOverlay
                    collected={letter.collected}
                    isHighlighted={isHighlighted}
                    isWrong={isWrong}
                    isMath={isMath}
                    cellSize={cellSize}
                    accentColor={palette.accentSecondary}
                  >
                    {isMath && !letter.collected ? (
                      <MathCrystal isWrong={isWrong} cellSize={cellSize}>
                        {letter.char}
                      </MathCrystal>
                    ) : (
                      letter.char
                    )}
                  </CollectibleOverlay>
                )}
              </Cell>
            )
          })}
        </LabyrinthRow>
      ))}
    </LabyrinthContainer>
  )
}

export default Labyrinth
