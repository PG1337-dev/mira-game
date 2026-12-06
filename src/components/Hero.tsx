import styled, { keyframes } from 'styled-components'
import { Direction, HeroSkin, Position } from '../types/game.types'

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-3px);
  }
`

const glow = keyframes`
  0%, 100% {
    filter: drop-shadow(0 0 5px rgba(255, 0, 255, 0.8))
            drop-shadow(0 0 10px rgba(0, 240, 255, 0.6));
  }
  50% {
    filter: drop-shadow(0 0 10px rgba(255, 0, 255, 1))
            drop-shadow(0 0 18px rgba(0, 240, 255, 0.9));
  }
`

const HeroContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  transform: translate(${props => props.x * props.cellSize}px, ${props => props.y * props.cellSize}px);
  transition: transform 0.13s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 12;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`

const FacingWrapper = styled.div<{ flipX: boolean; hop: boolean; cellSize: number }>`
  width: ${props => Math.round(props.cellSize * 0.86)}px;
  height: ${props => Math.round(props.cellSize * 0.86)}px;
  transform: scaleX(${props => (props.flipX ? -1 : 1)}) translateY(${props => (props.hop ? '-2px' : '0px')});
  transition: transform 0.12s ease-out;
`

const AnimeGirl = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  animation: ${float} 2s ease-in-out infinite, ${glow} 2s ease-in-out infinite;
`

const GirlSVG = styled.svg`
  width: 100%;
  height: 100%;
`

const bubblePulse = keyframes`
  0%, 100% {
    transform: scale(1);
    box-shadow:
      0 0 14px rgba(56, 189, 248, 0.85),
      0 0 26px rgba(244, 114, 182, 0.55),
      inset 0 0 12px rgba(255, 255, 255, 0.55);
  }
  50% {
    transform: scale(1.07);
    box-shadow:
      0 0 20px rgba(56, 189, 248, 1),
      0 0 34px rgba(244, 114, 182, 0.75),
      inset 0 0 16px rgba(255, 255, 255, 0.75);
  }
`

const BubbleAura = styled.div<{ cellSize: number }>`
  position: absolute;
  width: ${props => Math.round(props.cellSize * 1.18)}px;
  height: ${props => Math.round(props.cellSize * 1.18)}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 25%,
    rgba(255, 255, 255, 0.55) 0%,
    rgba(56, 189, 248, 0.22) 45%,
    rgba(244, 114, 182, 0.28) 80%,
    rgba(192, 132, 252, 0.35) 100%
  );
  border: 2px solid rgba(186, 230, 253, 0.9);
  animation: ${bubblePulse} 1.6s ease-in-out infinite;
  pointer-events: none;
  z-index: 2;
`

const FrozenShell = styled.div<{ cellSize: number }>`
  position: absolute;
  width: ${props => Math.round(props.cellSize * 0.96)}px;
  height: ${props => Math.round(props.cellSize * 0.96)}px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(186, 230, 253, 0.6), rgba(56, 189, 248, 0.4));
  border: 2px solid #e0f2fe;
  box-shadow: 0 0 16px rgba(125, 211, 252, 0.95), inset 0 0 10px rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  z-index: 3;
  pointer-events: none;
`

interface HeroProps {
  position: Position
  cellSize: number
  direction?: Direction
  skin?: HeroSkin
  stepToggle?: boolean
  hasBubbleShield?: boolean
  isFrozen?: boolean
}

function Hero({
  position,
  cellSize,
  direction = 'right',
  skin = 'anime',
  stepToggle = false,
  hasBubbleShield = false,
  isFrozen = false,
}: HeroProps) {
  const flipX = direction === 'left'

  const hairColor =
    skin === 'princess'
      ? '#f59e0b'
      : skin === 'fairy'
      ? '#ec4899'
      : skin === 'cat'
      ? '#312e81'
      : skin === 'astronaut'
      ? '#4c1d95'
      : '#4a0080'

  const outfitColor =
    skin === 'princess'
      ? '#ff69b4'
      : skin === 'fairy'
      ? '#34d399'
      : skin === 'cat'
      ? '#a855f7'
      : skin === 'astronaut'
      ? '#e2e8f0'
      : '#00f0ff'

  return (
    <HeroContainer x={position.x} y={position.y} cellSize={cellSize}>
      {hasBubbleShield && <BubbleAura cellSize={cellSize} />}
      {isFrozen && <FrozenShell cellSize={cellSize}>❄️</FrozenShell>}
      <FacingWrapper flipX={flipX} hop={stepToggle} cellSize={cellSize}>
        <AnimeGirl>
          <GirlSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            {/* Fairy wings behind body */}
            {skin === 'fairy' && (
              <g opacity="0.85">
                <ellipse cx="7" cy="19" rx="5" ry="3.5" fill="#a7f3d0" transform="rotate(-25 7 19)" />
                <ellipse cx="25" cy="19" rx="5" ry="3.5" fill="#a7f3d0" transform="rotate(25 25 19)" />
                <ellipse cx="8" cy="24" rx="3.5" ry="2.5" fill="#fbcfe8" transform="rotate(20 8 24)" />
                <ellipse cx="24" cy="24" rx="3.5" ry="2.5" fill="#fbcfe8" transform="rotate(-20 24 24)" />
              </g>
            )}

            {/* Cat tail */}
            {skin === 'cat' && (
              <path
                d="M 22 25 Q 28 24 27 18"
                stroke="#a855f7"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
              />
            )}

            {/* Head */}
            <ellipse cx="16" cy="12" rx="8" ry="8.5" fill="#ffd4a3" />

            {/* Hair */}
            <path
              d="M 8 10 Q 8 5.5 12 4.5 Q 16 3.5 20 4.5 Q 24 5.5 24 10 L 24 14 Q 24 8 20 7 Q 16 6 12 7 Q 8 8 8 14 Z"
              fill={hairColor}
            />
            <path d="M 10 8 Q 12 6 16 6 Q 20 6 22 8" fill={hairColor} />

            {/* Cat ears */}
            {skin === 'cat' && (
              <g>
                <polygon points="8,9 10,2 14,6" fill="#312e81" />
                <polygon points="9.5,8 10.5,4 12.5,6.5" fill="#f472b6" />
                <polygon points="24,9 22,2 18,6" fill="#312e81" />
                <polygon points="22.5,8 21.5,4 19.5,6.5" fill="#f472b6" />
              </g>
            )}

            {/* Princess crown */}
            {skin === 'princess' && (
              <g>
                <polygon points="10,6 12,1.5 16,4.5 20,1.5 22,6" fill="#ffd700" stroke="#f59e0b" strokeWidth="0.6" />
                <circle cx="16" cy="4.2" r="0.9" fill="#ff00ff" />
              </g>
            )}

            {/* Eyes */}
            <ellipse cx="12.5" cy="12.2" rx="1.5" ry="2.3" fill="#2d1b00" />
            <ellipse cx="19.5" cy="12.2" rx="1.5" ry="2.3" fill="#2d1b00" />
            <circle cx="13" cy="11.5" r="0.6" fill="#ffffff" />
            <circle cx="20" cy="11.5" r="0.6" fill="#ffffff" />

            {/* Blush */}
            <ellipse cx="10" cy="14.2" rx="2" ry="1" fill="#ffb3ba" opacity="0.65" />
            <ellipse cx="22" cy="14.2" rx="2" ry="1" fill="#ffb3ba" opacity="0.65" />

            {/* Mouth */}
            <path d="M 14 16 Q 16 17.5 18 16" stroke="#ff69b4" strokeWidth="0.9" fill="none" strokeLinecap="round" />

            {/* Astronaut helmet visor */}
            {skin === 'astronaut' && (
              <circle cx="16" cy="12" r="9.5" fill="rgba(125, 211, 252, 0.22)" stroke="#e2e8f0" strokeWidth="1.6" />
            )}

            {/* Body */}
            <rect x="11.5" y="20" width="9" height="8" rx="2.5" fill={outfitColor} />
            {skin === 'astronaut' && <circle cx="16" cy="24" r="1.5" fill="#00f0ff" />}

            {/* Arms */}
            <rect x="9.5" y="21.5" width="2" height="5.5" rx="1" fill={skin === 'astronaut' ? '#e2e8f0' : '#ffd4a3'} />
            <rect x="20.5" y="21.5" width="2" height="5.5" rx="1" fill={skin === 'astronaut' ? '#e2e8f0' : '#ffd4a3'} />

            {/* Fairy wand */}
            {skin === 'fairy' && (
              <g>
                <line x1="22.5" y1="24" x2="28" y2="17" stroke="#ffd700" strokeWidth="1.2" />
                <circle cx="28" cy="17" r="1.8" fill="#fde047" />
              </g>
            )}

            {/* Legs */}
            <rect x="13" y="27" width="2" height="4" rx="1" fill={skin === 'astronaut' ? '#cbd5e1' : '#ffd4a3'} />
            <rect x="17" y="27" width="2" height="4" rx="1" fill={skin === 'astronaut' ? '#cbd5e1' : '#ffd4a3'} />

            {/* Shoes */}
            <ellipse cx="14" cy="30.5" rx="1.6" ry="1" fill="#ff00ff" />
            <ellipse cx="18" cy="30.5" rx="1.6" ry="1" fill="#ff00ff" />

            {/* Hair ribbons (for classic anime skin) */}
            {skin === 'anime' && (
              <g>
                <circle cx="9" cy="10" r="2" fill="#ff00ff" />
                <circle cx="23" cy="10" r="2" fill="#ff00ff" />
              </g>
            )}
          </GirlSVG>
        </AnimeGirl>
      </FacingWrapper>
    </HeroContainer>
  )
}

export default Hero
