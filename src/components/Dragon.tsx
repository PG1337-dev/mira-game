import styled, { keyframes } from 'styled-components'
import { Enemy } from '../types/game.types'

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-4px);
  }
`

const fireGlow = keyframes`
  0%, 100% {
    filter: drop-shadow(0 0 6px rgba(255, 102, 0, 0.8))
            drop-shadow(0 0 12px rgba(255, 0, 0, 0.6));
  }
  50% {
    filter: drop-shadow(0 0 12px rgba(255, 102, 0, 1))
            drop-shadow(0 0 20px rgba(255, 0, 0, 0.85));
  }
`

const DragonContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  transform: translate(${props => props.x * props.cellSize}px, ${props => props.y * props.cellSize}px);
  transition: transform 0.22s ease-out;
  z-index: 10;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`

const DragonSprite = styled.div<{ flipX: boolean; cellSize: number; isFrozen: boolean }>`
  width: ${props => Math.round(props.cellSize * 0.9)}px;
  height: ${props => Math.round(props.cellSize * 0.9)}px;
  position: relative;
  transform: scaleX(${props => (props.flipX ? -1 : 1)});
  animation: ${props => (props.isFrozen ? 'none' : float)} 1.6s ease-in-out infinite,
    ${props => (props.isFrozen ? 'none' : fireGlow)} 1.8s ease-in-out infinite;
  filter: ${props =>
    props.isFrozen
      ? 'hue-rotate(185deg) saturate(1.4) brightness(1.25) drop-shadow(0 0 8px #7dd3fc)'
      : 'none'};
`

const IceOverlay = styled.div`
  position: absolute;
  inset: -2px;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(186, 230, 253, 0.55), rgba(56, 189, 248, 0.35));
  border: 2px solid #e0f2fe;
  box-shadow: 0 0 14px rgba(125, 211, 252, 0.9), inset 0 0 10px rgba(255, 255, 255, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  pointer-events: none;
`

const DragonSVG = styled.svg`
  width: 100%;
  height: 100%;
`

interface DragonProps {
  enemy: Enemy
  cellSize: number
  isFrozen?: boolean
}

function Dragon({ enemy, cellSize, isFrozen = false }: DragonProps) {
  return (
    <DragonContainer x={enemy.x} y={enemy.y} cellSize={cellSize}>
      <DragonSprite flipX={enemy.direction === 'left'} cellSize={cellSize} isFrozen={isFrozen}>
        <DragonSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="16" cy="18" rx="10" ry="8" fill="#8B0000" />
          <ellipse cx="16" cy="12" rx="7" ry="6" fill="#A52A2A" />
          <path d="M 10 10 L 8 6 L 11 9" fill="#4A0000" stroke="#4A0000" strokeWidth="1" />
          <path d="M 22 10 L 24 6 L 21 9" fill="#4A0000" stroke="#4A0000" strokeWidth="1" />
          <ellipse cx="13" cy="11" rx="1.5" ry="2" fill="#FFD700" />
          <ellipse cx="19" cy="11" rx="1.5" ry="2" fill="#FFD700" />
          <circle cx="13" cy="11" r="0.8" fill="#000000" />
          <circle cx="19" cy="11" r="0.8" fill="#000000" />
          <ellipse cx="14" cy="14" rx="1" ry="0.8" fill="#4A0000" />
          <ellipse cx="18" cy="14" rx="1" ry="0.8" fill="#4A0000" />
          <path d="M 16 15 Q 14 16 12 18" stroke="#FF6600" strokeWidth="1.5" fill="none" opacity="0.8" />
          <path d="M 16 15 Q 18 16 20 18" stroke="#FF6600" strokeWidth="1.5" fill="none" opacity="0.8" />
          <ellipse cx="10" cy="16" rx="5" ry="8" fill="#8B0000" opacity="0.75" transform="rotate(-20 10 16)" />
          <ellipse cx="22" cy="16" rx="5" ry="8" fill="#8B0000" opacity="0.75" transform="rotate(20 22 16)" />
          <path d="M 16 24 Q 18 27 20 29" fill="#8B0000" stroke="#4A0000" strokeWidth="1" />
          <path d="M 20 29 L 22 30 L 20 28" fill="#FFD700" />
          <ellipse cx="16" cy="19" rx="5" ry="4" fill="#CD5C5C" opacity="0.6" />
        </DragonSVG>
        {isFrozen && <IceOverlay>❄️</IceOverlay>}
      </DragonSprite>
    </DragonContainer>
  )
}

export default Dragon
