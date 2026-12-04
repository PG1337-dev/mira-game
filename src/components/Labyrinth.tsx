import styled, { keyframes, css } from 'styled-components'
import { Position, Letter, SafeRoom } from '../types/game.types'
import { WorldThemePalette } from '../styles/worldThemes'

const pulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 12px currentColor, inset 0 0 8px currentColor;
  }
  50% {
    box-shadow: 0 0 24px currentColor, inset 0 0 16px currentColor;
  }
`

const letterFloat = keyframes`
  0%, 100% {
    transform: translateY(0px) scale(1);
  }
  50% {
    transform: translateY(-2px) scale(1.07);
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
  edgeTop: boolean
  edgeBottom: boolean
  edgeLeft: boolean
  edgeRight: boolean
  palette: WorldThemePalette
}>`
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  position: relative;
  box-sizing: border-box;

  ${props =>
    props.isWall &&
    css`
      background: ${props.palette.wallBg};
      border-top: ${props.edgeTop ? `2px solid ${props.palette.wallRim}` : 'none'};
      border-bottom: ${props.edgeBottom ? `2px solid ${props.palette.wallRim}` : 'none'};
      border-left: ${props.edgeLeft ? `2px solid ${props.palette.wallRim}` : 'none'};
      border-right: ${props.edgeRight ? `2px solid ${props.palette.wallRim}` : 'none'};
      box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.65);
    `}

  ${props =>
    !props.isWall &&
    !props.isStart &&
    !props.isFinish &&
    !props.isSafeRoom &&
    css`
      background-color: ${props.palette.pathBg};
      border: 1px solid ${props.palette.gridLine};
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
        transparent 74%
      );
    `}

  ${props =>
    props.isStart &&
    css`
      background: radial-gradient(circle, #34d399, ${props.palette.pathBg});
      box-shadow: inset 0 0 10px rgba(52, 211, 153, 0.7);
    `}

  ${props =>
    props.isSafeRoom &&
    css`
      background: radial-gradient(circle, #22c55e, #14532d);
      box-shadow: inset 0 0 10px rgba(74, 222, 128, 0.55);
      border: 2px solid #4ade80;
    `}

  ${props =>
    props.isFinish &&
    css`
      background: radial-gradient(
        circle,
        ${props.canFinish ? props.palette.finishColor : '#334155'},
        ${props.palette.pathBg}
      );
      color: ${props.canFinish ? props.palette.finishColor : '#94a3b8'};
      animation: ${props.canFinish ? css`${pulse} 1.8s ease-in-out infinite` : 'none'};
    `}
`

const PathDot = styled.div<{ color: string; cellSize: number }>`
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${props => Math.max(3, Math.round(props.cellSize * 0.13))}px;
  height: ${props => Math.max(3, Math.round(props.cellSize * 0.13))}px;
  border-radius: 50%;
  background: ${props => props.color};
  transform: translate(-50%, -50%);
  pointer-events: none;
`

const CollectibleOverlay = styled.div<{
  collected: boolean
  isWrong: boolean
  cellSize: number
}>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${props =>
    props.isWrong
      ? css`${wobble} 0.35s ease-in-out`
      : !props.collected
      ? css`${letterFloat} 2s ease-in-out infinite`
      : 'none'};
  opacity: ${props => (props.collected ? 0.25 : 1)};
  pointer-events: none;
  z-index: 6;
`

const TokenBadge = styled.span<{
  isHighlighted: boolean
  isWrong: boolean
  isMath: boolean
  collected: boolean
  cellSize: number
  palette: WorldThemePalette
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: ${props => Math.round(props.cellSize * 0.78)}px;
  height: ${props => Math.round(props.cellSize * 0.76)}px;
  padding: 0 2px;
  border-radius: ${props => (props.isMath ? '8px' : '50%')};
  font-size: ${props =>
    props.isMath
      ? Math.max(11, Math.round(props.cellSize * 0.42))
      : Math.max(12, Math.round(props.cellSize * 0.5))}px;
  font-weight: 800;
  background: ${props =>
    props.collected
      ? 'rgba(15, 23, 42, 0.35)'
      : props.isWrong
      ? 'rgba(234, 88, 12, 0.9)'
      : props.isHighlighted
      ? 'linear-gradient(135deg, #f59e0b, #fde047)'
      : props.palette.letterBg};
  color: ${props =>
    props.collected
      ? '#94a3b8'
      : props.isWrong
      ? '#ffffff'
      : props.isHighlighted
      ? '#0f172a'
      : props.palette.letterText};
  border: 2px solid
    ${props =>
      props.collected
        ? 'rgba(148, 163, 184, 0.3)'
        : props.isWrong
        ? '#fb923c'
        : props.isHighlighted
        ? '#ffffff'
        : props.palette.accentSecondary};
  box-shadow: ${props =>
    props.collected
      ? 'none'
      : props.isHighlighted
      ? '0 0 14px rgba(253, 224, 71, 0.9)'
      : `0 2px 8px rgba(0, 0, 0, 0.45), 0 0 8px ${props.palette.accentSecondary}55`};
  text-decoration: ${props => (props.collected ? 'line-through' : 'none')};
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
  const height = maze.length
  const width = maze[0]?.length || 0

  return (
    <LabyrinthContainer bg={palette.wallBg}>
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

            // Draw crisp luminous rim ONLY on wall edges touching a walkable path
            const edgeTop = isWall && rowIndex > 0 && maze[rowIndex - 1][colIndex] === 0
            const edgeBottom = isWall && rowIndex < height - 1 && maze[rowIndex + 1][colIndex] === 0
            const edgeLeft = isWall && colIndex > 0 && maze[rowIndex][colIndex - 1] === 0
            const edgeRight = isWall && colIndex < width - 1 && maze[rowIndex][colIndex + 1] === 0

            const showPathDot = !isWall && !isStart && !isFinish && !isSafeRoom && !letter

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
                edgeTop={edgeTop}
                edgeBottom={edgeBottom}
                edgeLeft={edgeLeft}
                edgeRight={edgeRight}
                palette={palette}
              >
                {showPathDot && <PathDot color={palette.pathDot} cellSize={cellSize} />}
                {isSafeRoom && <IconOverlay cellSize={cellSize}>🏠</IconOverlay>}
                {isFinish && <IconOverlay cellSize={cellSize}>{canFinish ? '🏁' : '🔒'}</IconOverlay>}
                {letter && (
                  <CollectibleOverlay
                    collected={letter.collected}
                    isWrong={isWrong}
                    cellSize={cellSize}
                  >
                    <TokenBadge
                      isHighlighted={isHighlighted}
                      isWrong={isWrong}
                      isMath={isMath}
                      collected={letter.collected}
                      cellSize={cellSize}
                      palette={palette}
                    >
                      {letter.char}
                    </TokenBadge>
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
