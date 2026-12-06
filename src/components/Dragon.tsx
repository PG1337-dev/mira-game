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
            drop-shadow(0 0 12px rgba(255, 0, 0, 0.55));
  }
  50% {
    filter: drop-shadow(0 0 12px rgba(255, 102, 0, 1))
            drop-shadow(0 0 20px rgba(255, 0, 0, 0.8));
  }
`

const iceGlow = keyframes`
  0%, 100% {
    filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.85));
  }
  50% {
    filter: drop-shadow(0 0 14px rgba(125, 211, 252, 1));
  }
`

const ghostGlow = keyframes`
  0%, 100% {
    opacity: 0.92;
    filter: drop-shadow(0 0 8px rgba(192, 132, 252, 0.85));
  }
  50% {
    opacity: 0.72;
    filter: drop-shadow(0 0 14px rgba(103, 232, 249, 0.95));
  }
`

const slimeBounce = keyframes`
  0%, 100% {
    transform: scale(1, 1);
  }
  50% {
    transform: scale(1.08, 0.9);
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

const MonsterSprite = styled.div<{
  flipX: boolean
  cellSize: number
  isFrozen: boolean
  monsterType: Enemy['type']
}>`
  width: ${props => Math.round(props.cellSize * 0.9)}px;
  height: ${props => Math.round(props.cellSize * 0.9)}px;
  position: relative;
  transform: scaleX(${props => (props.flipX ? -1 : 1)});
  animation: ${props =>
    props.isFrozen
      ? 'none'
      : props.monsterType === 'ice-monster'
      ? float
      : props.monsterType === 'ghost'
      ? float
      : props.monsterType === 'slime'
      ? slimeBounce
      : float}
    1.6s ease-in-out infinite,
    ${props =>
      props.isFrozen
        ? 'none'
        : props.monsterType === 'ice-monster'
        ? iceGlow
        : props.monsterType === 'ghost'
        ? ghostGlow
        : props.monsterType === 'slime'
        ? 'none'
        : fireGlow}
      1.8s ease-in-out infinite;
  filter: ${props =>
    props.isFrozen
      ? 'hue-rotate(185deg) saturate(1.4) brightness(1.25) drop-shadow(0 0 8px #7dd3fc)'
      : props.monsterType === 'slime'
      ? 'drop-shadow(0 0 8px rgba(74, 222, 128, 0.85))'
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

const MonsterSVG = styled.svg`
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
      <MonsterSprite
        flipX={enemy.direction === 'left'}
        cellSize={cellSize}
        isFrozen={isFrozen}
        monsterType={enemy.type}
      >
        {enemy.type === 'dragon' && (
          <MonsterSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="16" cy="18" rx="10" ry="8" fill="#8B0000" />
            <ellipse cx="16" cy="12" rx="7" ry="6" fill="#A52A2A" />
            <path d="M 10 10 L 8 6 L 11 9" fill="#4A0000" stroke="#4A0000" strokeWidth="1" />
            <path d="M 22 10 L 24 6 L 21 9" fill="#4A0000" stroke="#4A0000" strokeWidth="1" />
            <ellipse cx="13" cy="11" rx="1.5" ry="2" fill="#FFD700" />
            <ellipse cx="19" cy="11" rx="1.5" ry="2" fill="#FFD700" />
            <circle cx="13" cy="11" r="0.8" fill="#000000" />
            <circle cx="19" cy="11" r="0.8" fill="#000000" />
            <path d="M 16 15 Q 14 16 12 18" stroke="#FF6600" strokeWidth="1.5" fill="none" />
            <path d="M 16 15 Q 18 16 20 18" stroke="#FF6600" strokeWidth="1.5" fill="none" />
            <ellipse cx="10" cy="16" rx="5" ry="8" fill="#8B0000" opacity="0.75" transform="rotate(-20 10 16)" />
            <ellipse cx="22" cy="16" rx="5" ry="8" fill="#8B0000" opacity="0.75" transform="rotate(20 22 16)" />
            <ellipse cx="16" cy="19" rx="5" ry="4" fill="#CD5C5C" opacity="0.65" />
          </MonsterSVG>
        )}

        {enemy.type === 'ice-monster' && (
          <MonsterSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            {/* Frosty Yeti / Ice Golem */}
            <polygon points="10,9 8,2 13,7" fill="#e0f2fe" />
            <polygon points="22,9 24,2 19,7" fill="#e0f2fe" />
            <polygon points="16,7 16,1 18,7" fill="#bae6fd" />
            <ellipse cx="16" cy="18" rx="10" ry="9" fill="#0284c7" />
            <ellipse cx="16" cy="14" rx="8.5" ry="7.5" fill="#38bdf8" />
            <ellipse cx="16" cy="20" rx="6" ry="5" fill="#bae6fd" opacity="0.7" />
            <ellipse cx="12.5" cy="12.5" rx="1.7" ry="2" fill="#e0f2fe" />
            <ellipse cx="19.5" cy="12.5" rx="1.7" ry="2" fill="#e0f2fe" />
            <circle cx="12.5" cy="12.8" r="0.9" fill="#0c4a6e" />
            <circle cx="19.5" cy="12.8" r="0.9" fill="#0c4a6e" />
            <path d="M 12 16.5 L 14 15.5 L 16 17 L 18 15.5 L 20 16.5" stroke="#0c4a6e" strokeWidth="1.2" fill="none" />
          </MonsterSVG>
        )}

        {enemy.type === 'ghost' && (
          <MonsterSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            {/* Cute-spooky glowing ghost */}
            <path
              d="M 7 26 L 7 14 A 9 9 0 0 1 25 14 L 25 26 L 21 23 L 18 26 L 14 23 L 11 26 Z"
              fill="#c084fc"
              stroke="#e9d5ff"
              strokeWidth="1.2"
            />
            <ellipse cx="12.5" cy="13.5" rx="2" ry="2.5" fill="#1e1b4b" />
            <ellipse cx="19.5" cy="13.5" rx="2" ry="2.5" fill="#1e1b4b" />
            <circle cx="13" cy="12.8" r="0.8" fill="#67e8f9" />
            <circle cx="20" cy="12.8" r="0.8" fill="#67e8f9" />
            <ellipse cx="16" cy="18" rx="2.2" ry="1.8" fill="#1e1b4b" />
          </MonsterSVG>
        )}

        {enemy.type === 'slime' && (
          <MonsterSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            {/* Bouncy neon slime monster */}
            <path
              d="M 5 24 Q 5 9 16 8 Q 27 9 27 24 Q 27 28 16 28 Q 5 28 5 24 Z"
              fill="#22c55e"
              stroke="#bbf7d0"
              strokeWidth="1.2"
            />
            <ellipse cx="11" cy="13" rx="2.5" ry="1.2" fill="#dcfce7" opacity="0.7" transform="rotate(-20 11 13)" />
            <circle cx="12" cy="18" r="2.6" fill="#ffffff" />
            <circle cx="20" cy="18" r="2.6" fill="#ffffff" />
            <circle cx="12.5" cy="18" r="1.3" fill="#052e16" />
            <circle cx="20.5" cy="18" r="1.3" fill="#052e16" />
            <path d="M 13 23 Q 16 25 19 23" stroke="#052e16" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </MonsterSVG>
        )}

        {isFrozen && <IceOverlay>❄️</IceOverlay>}
      </MonsterSprite>
    </DragonContainer>
  )
}

export default Dragon
