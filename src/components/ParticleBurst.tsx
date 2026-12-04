import { useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import { Position } from '../types/game.types'

const burstMove = (dx: number, dy: number) => keyframes`
  0% {
    transform: translate(0, 0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(${dx}px, ${dy}px) scale(0.2);
    opacity: 0;
  }
`

const floatLabel = keyframes`
  0% {
    transform: translate(-50%, 0) scale(0.7);
    opacity: 0;
  }
  20% {
    transform: translate(-50%, -12px) scale(1.1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -44px) scale(1);
    opacity: 0;
  }
`

const BurstContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: ${props => props.y * props.cellSize + props.cellSize / 2}px;
  left: ${props => props.x * props.cellSize + props.cellSize / 2}px;
  pointer-events: none;
  z-index: 30;
`

const Dot = styled.div<{ dx: number; dy: number; color: string; size: number }>`
  position: absolute;
  width: ${props => props.size}px;
  height: ${props => props.size}px;
  border-radius: 50%;
  background: ${props => props.color};
  box-shadow: 0 0 8px ${props => props.color};
  animation: ${props => burstMove(props.dx, props.dy)} 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
`

const PraiseText = styled.div<{ color: string }>`
  position: absolute;
  top: -8px;
  left: 0;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 800;
  color: ${props => props.color};
  text-shadow: 0 0 10px ${props => props.color}, 0 2px 4px rgba(0, 0, 0, 0.8);
  animation: ${floatLabel} 0.9s ease-out forwards;
`

export interface BurstEvent {
  id: number
  position: Position
  text: string
  color: string
  colors: string[]
}

interface ParticleBurstProps {
  burst: BurstEvent
  cellSize: number
  onDone: (id: number) => void
}

const DIRECTIONS = [
  { dx: 28, dy: -26 },
  { dx: -28, dy: -24 },
  { dx: 34, dy: 8 },
  { dx: -34, dy: 10 },
  { dx: 18, dy: 30 },
  { dx: -18, dy: 30 },
  { dx: 0, dy: -36 },
  { dx: 24, dy: -10 },
  { dx: -24, dy: -10 },
  { dx: 0, dy: 32 },
]

export function ParticleBurst({ burst, cellSize, onDone }: ParticleBurstProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDone(burst.id), 950)
    return () => window.clearTimeout(timer)
  }, [burst.id, onDone])

  return (
    <BurstContainer x={burst.position.x} y={burst.position.y} cellSize={cellSize}>
      {DIRECTIONS.map((dir, i) => (
        <Dot
          key={i}
          dx={dir.dx}
          dy={dir.dy}
          size={i % 2 === 0 ? 7 : 5}
          color={burst.colors[i % burst.colors.length]}
        />
      ))}
      <PraiseText color={burst.color}>{burst.text}</PraiseText>
    </BurstContainer>
  )
}

const confettiFall = keyframes`
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(105vh) rotate(540deg);
    opacity: 0.2;
  }
`

const ConfettiLayer = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1200;
  overflow: hidden;
`

const ConfettiPiece = styled.div<{
  left: number
  delay: number
  duration: number
  color: string
}>`
  position: absolute;
  top: -16px;
  left: ${props => props.left}%;
  width: 10px;
  height: 16px;
  border-radius: 3px;
  background: ${props => props.color};
  box-shadow: 0 0 8px ${props => props.color};
  animation: ${confettiFall} ${props => props.duration}s linear ${props => props.delay}s infinite;
`

const CONFETTI_COLORS = ['#00f0ff', '#ff00ff', '#ffd700', '#34d399', '#ff69b4', '#7dd3fc']

export function ConfettiOverlay() {
  const pieces = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 29) % 100,
    delay: ((i * 7) % 20) * 0.12,
    duration: 2.2 + (i % 5) * 0.45,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }))

  return (
    <ConfettiLayer>
      {pieces.map((p, i) => (
        <ConfettiPiece key={i} {...p} />
      ))}
    </ConfettiLayer>
  )
}
