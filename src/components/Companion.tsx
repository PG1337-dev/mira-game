import styled, { keyframes } from 'styled-components'
import { Companion as CompanionType, Direction } from '../types/game.types'

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-3px);
  }
`

const auraPulse = keyframes`
  0%, 100% {
    transform: scale(0.95);
    opacity: 0.45;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.85;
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

const AuraRing = styled.div<{ color: string; cellSize: number; scale: number }>`
  position: absolute;
  width: ${props => Math.round(props.cellSize * 0.85 * props.scale)}px;
  height: ${props => Math.round(props.cellSize * 0.85 * props.scale)}px;
  border-radius: 50%;
  border: 1.5px solid ${props => props.color};
  background: radial-gradient(circle, ${props => props.color}2e 0%, transparent 72%);
  box-shadow: 0 0 12px ${props => props.color};
  animation: ${auraPulse} 1.8s ease-in-out infinite;
`

const SpriteWrapper = styled.div<{
  cellSize: number
  scale: number
  flipX: boolean
  glowColor: string
}>`
  width: ${props => Math.round(props.cellSize * 0.88 * props.scale)}px;
  height: ${props => Math.round(props.cellSize * 0.88 * props.scale)}px;
  position: relative;
  transform: scaleX(${props => (props.flipX ? -1 : 1)});
  filter: drop-shadow(0 0 6px ${props => props.glowColor});
`

const AnimatedBody = styled.div`
  width: 100%;
  height: 100%;
  animation: ${float} 1.9s ease-in-out infinite;
`

const HumanSVG = styled.svg`
  width: 100%;
  height: 100%;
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
  direction?: Direction
  isFrozen?: boolean
}

function Companion({ companion, cellSize, direction = 'right', isFrozen = false }: CompanionProps) {
  const { tier, scale, accentColor } = companion.config

  const hairColor =
    tier === 1
      ? '#3b82f6'
      : tier === 2
      ? '#0284c7'
      : tier === 3
      ? '#dc2626'
      : tier === 4
      ? '#7c3aed'
      : '#f59e0b'

  const outfitColor =
    tier === 1
      ? '#38bdf8'
      : tier === 2
      ? '#0ea5e9'
      : tier === 3
      ? '#ea580c'
      : tier === 4
      ? '#9333ea'
      : '#fbbf24'

  const capeColor =
    tier === 1
      ? '#1d4ed8'
      : tier === 2
      ? '#7dd3fc'
      : tier === 3
      ? '#b91c1c'
      : tier === 4
      ? '#581c87'
      : '#fef08a'

  return (
    <CompanionContainer x={companion.x} y={companion.y} cellSize={cellSize}>
      <AuraRing color={accentColor} cellSize={cellSize} scale={scale} />
      <SpriteWrapper
        cellSize={cellSize}
        scale={scale}
        flipX={direction === 'left'}
        glowColor={accentColor}
      >
        <AnimatedBody>
          <HumanSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            {/* Tier 5: Radiant Golden Wings */}
            {tier >= 5 && (
              <g opacity="0.92">
                <path d="M 10 20 Q 1 12 3 7 Q 9 11 12 17 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.6" />
                <path d="M 22 20 Q 31 12 29 7 Q 23 11 20 17 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.6" />
              </g>
            )}

            {/* Heroic Cape (grows fuller on higher tiers) */}
            <path
              d={tier >= 3 ? 'M 10 19 L 6 29 L 26 29 L 22 19 Z' : 'M 11 20 L 9 27 L 23 27 L 21 20 Z'}
              fill={capeColor}
              opacity="0.88"
            />

            {/* Head (same cute anime style as Mira) */}
            <ellipse cx="16" cy="12" rx="7.6" ry="8" fill="#ffd4a3" />

            {/* Spiky/Stylish Anime Protector Hair */}
            <path
              d="M 8 11 Q 8 5 12 4.5 L 14 2.5 L 16 4.5 L 19 2.5 L 20.5 4.8 Q 24 5.5 24 11 L 23.5 13.5 Q 22 8 16 7.5 Q 10 8 8.5 13.5 Z"
              fill={hairColor}
            />

            {/* Tier 3: Knight Golden Headband */}
            {tier === 3 && (
              <rect x="9" y="7.5" width="14" height="1.6" rx="0.8" fill="#fde047" />
            )}

            {/* Tier 4: Floating Star Crest */}
            {tier === 4 && (
              <polygon points="16,0.5 17.2,3 20,3.2 17.8,4.8 18.5,7.4 16,5.8 13.5,7.4 14.2,4.8 12,3.2 14.8,3" fill="#fde047" />
            )}

            {/* Tier 5: Legendary Crown */}
            {tier === 5 && (
              <g>
                <polygon points="10,6.5 11.8,2 16,4.8 20.2,2 22,6.5" fill="#fde047" stroke="#f59e0b" strokeWidth="0.6" />
                <circle cx="16" cy="4.8" r="1" fill="#38bdf8" />
              </g>
            )}

            {/* Determined Sparkly Anime Eyes */}
            <ellipse cx="12.6" cy="12.2" rx="1.5" ry="2.2" fill="#1e293b" />
            <ellipse cx="19.4" cy="12.2" rx="1.5" ry="2.2" fill="#1e293b" />
            <circle cx="13.1" cy="11.5" r="0.6" fill="#ffffff" />
            <circle cx="19.9" cy="11.5" r="0.6" fill="#ffffff" />

            {/* Blush & Smile */}
            <ellipse cx="10.2" cy="14.2" rx="1.6" ry="0.8" fill="#fda4af" opacity="0.55" />
            <ellipse cx="21.8" cy="14.2" rx="1.6" ry="0.8" fill="#fda4af" opacity="0.55" />
            <path d="M 14.2 15.8 Q 16 17.2 17.8 15.8" stroke="#be185d" strokeWidth="0.85" fill="none" strokeLinecap="round" />

            {/* Tier 2: Frost Scarf */}
            {tier === 2 && (
              <g>
                <rect x="11" y="19" width="10" height="2.4" rx="1" fill="#e0f2fe" />
                <path d="M 19 20.5 L 22 25 L 20 25.5 L 17.5 21 Z" fill="#bae6fd" />
              </g>
            )}

            {/* Tunic / Armor Body */}
            <rect x="11.5" y="19.8" width="9" height="8" rx="2.2" fill={outfitColor} />
            <rect x="12" y="23.5" width="8" height="1.5" fill="#fde047" opacity="0.9" />

            {/* Arms */}
            <rect x="9.3" y="21" width="2.2" height="5.5" rx="1" fill="#ffd4a3" />
            <rect x="20.5" y="21" width="2.2" height="5.5" rx="1" fill="#ffd4a3" />

            {/* Tier 1: Round Mini Shield */}
            {tier === 1 && (
              <g>
                <circle cx="24" cy="23.5" r="3.4" fill="#0284c7" stroke="#fde047" strokeWidth="1" />
                <circle cx="24" cy="23.5" r="1.1" fill="#e0f2fe" />
              </g>
            )}

            {/* Tier 2: Glowing Ice Staff */}
            {tier === 2 && (
              <g>
                <line x1="23" y1="27" x2="26.5" y2="12" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
                <polygon points="26.5,8.5 28.8,12 26.5,15.5 24.2,12" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.6" />
              </g>
            )}

            {/* Tier 3: Flame Sword */}
            {tier === 3 && (
              <g>
                <line x1="23" y1="25" x2="28" y2="14" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
                <path d="M 26 16 Q 29 12 27 10 Q 30 13 28 17 Z" fill="#f97316" />
                <line x1="21.5" y1="23.5" x2="24.8" y2="25.2" stroke="#f59e0b" strokeWidth="1.4" />
              </g>
            )}

            {/* Tier 4+: Dual Fire & Ice Magic Orbs */}
            {tier >= 4 && (
              <g>
                <circle cx="6.5" cy="18" r="2.3" fill="#38bdf8" stroke="#ffffff" strokeWidth="0.6" />
                <circle cx="25.5" cy="18" r="2.3" fill="#f97316" stroke="#fde047" strokeWidth="0.6" />
              </g>
            )}

            {/* Legs & Boots */}
            <rect x="13" y="27" width="2" height="3.8" rx="1" fill="#334155" />
            <rect x="17" y="27" width="2" height="3.8" rx="1" fill="#334155" />
            <ellipse cx="14" cy="30.6" rx="1.6" ry="1" fill={hairColor} />
            <ellipse cx="18" cy="30.6" rx="1.6" ry="1" fill={hairColor} />
          </HumanSVG>
        </AnimatedBody>
      </SpriteWrapper>
      {isFrozen && <FrozenBlock cellSize={cellSize}>🧊</FrozenBlock>}
    </CompanionContainer>
  )
}

export default Companion
