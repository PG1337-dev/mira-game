import styled, { keyframes } from 'styled-components'
import { Companion as CompanionType } from '../types/game.types'

const bob = keyframes`
  0%, 100% {
    transform: translateY(0px) scale(1);
  }
  50% {
    transform: translateY(-4px) scale(1.06);
  }
`

const auraPulse = keyframes`
  0%, 100% {
    transform: scale(0.95);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.12);
    opacity: 0.95;
  }
`

const CompanionContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  transform: translate(${props => props.x * props.cellSize}px, ${props => props.y * props.cellSize}px);
  transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 11;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`

const AuraRing = styled.div<{ color: string; cellSize: number }>`
  position: absolute;
  width: ${props => Math.round(props.cellSize * 0.86)}px;
  height: ${props => Math.round(props.cellSize * 0.86)}px;
  border-radius: 50%;
  border: 2px solid ${props => props.color};
  background: radial-gradient(circle, ${props => props.color}33 0%, transparent 72%);
  box-shadow: 0 0 12px ${props => props.color};
  animation: ${auraPulse} 1.8s ease-in-out infinite;
`

const EmojiBadge = styled.div<{ cellSize: number }>`
  position: relative;
  font-size: ${props => Math.max(15, Math.round(props.cellSize * 0.62))}px;
  line-height: 1;
  animation: ${bob} 1.5s ease-in-out infinite;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.6));
`

const MiniShield = styled.span`
  position: absolute;
  bottom: -2px;
  right: -4px;
  font-size: 10px;
`

const FrozenBlock = styled.div<{ cellSize: number }>`
  position: absolute;
  width: ${props => Math.round(props.cellSize * 0.92)}px;
  height: ${props => Math.round(props.cellSize * 0.92)}px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(186, 230, 253, 0.6), rgba(56, 189, 248, 0.4));
  border: 2px solid #e0f2fe;
  box-shadow: 0 0 14px rgba(125, 211, 252, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  z-index: 3;
`

interface CompanionProps {
  companion: CompanionType
  cellSize: number
  isFrozen?: boolean
}

function Companion({ companion, cellSize, isFrozen = false }: CompanionProps) {
  return (
    <CompanionContainer x={companion.x} y={companion.y} cellSize={cellSize}>
      <AuraRing color={companion.config.accentColor} cellSize={cellSize} />
      <EmojiBadge cellSize={cellSize}>
        {companion.config.emoji}
        <MiniShield>❄️</MiniShield>
      </EmojiBadge>
      {isFrozen && <FrozenBlock cellSize={cellSize}>🧊</FrozenBlock>}
    </CompanionContainer>
  )
}

export default Companion
