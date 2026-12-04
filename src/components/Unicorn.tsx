import styled, { keyframes } from 'styled-components'
import { Unicorn as UnicornType } from '../types/game.types'

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-4px);
  }
`

const sparkle = keyframes`
  0%, 100% {
    opacity: 1;
    filter: drop-shadow(0 0 8px rgba(255, 192, 203, 0.9))
            drop-shadow(0 0 15px rgba(138, 43, 226, 0.7));
  }
  50% {
    opacity: 0.85;
    filter: drop-shadow(0 0 14px rgba(255, 192, 203, 1))
            drop-shadow(0 0 24px rgba(138, 43, 226, 0.9));
  }
`

const UnicornContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  transform: translate(${props => props.x * props.cellSize}px, ${props => props.y * props.cellSize}px);
  transition: transform 0.35s ease-in-out;
  z-index: 9;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`

const UnicornSprite = styled.div<{ cellSize: number }>`
  width: ${props => Math.round(props.cellSize * 0.88)}px;
  height: ${props => Math.round(props.cellSize * 0.88)}px;
  position: relative;
  animation: ${float} 2.6s ease-in-out infinite, ${sparkle} 2s ease-in-out infinite;
`

const UnicornSVG = styled.svg`
  width: 100%;
  height: 100%;
`

interface UnicornProps {
  unicorn: UnicornType
  cellSize: number
}

function Unicorn({ unicorn, cellSize }: UnicornProps) {
  return (
    <UnicornContainer x={unicorn.x} y={unicorn.y} cellSize={cellSize}>
      <UnicornSprite cellSize={cellSize}>
        <UnicornSVG viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="hornGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFD700" />
              <stop offset="50%" stopColor="#FF69B4" />
              <stop offset="100%" stopColor="#BA55D3" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="20" rx="9" ry="7" fill="#FFE4E1" />
          <ellipse cx="16" cy="13" rx="7" ry="8" fill="#FFF0F5" />
          <path d="M 16 4 L 14 10 L 18 10 Z" fill="url(#hornGradient)" stroke="#FFD700" strokeWidth="0.5" />
          <circle cx="16" cy="6" r="1" fill="#FFFFFF" opacity="0.9" />
          <path d="M 10 10 Q 8 8 9 12 Q 10 14 11 12" fill="#FF69B4" opacity="0.85" />
          <path d="M 12 9 Q 10 7 11 11 Q 12 13 13 11" fill="#BA55D3" opacity="0.85" />
          <path d="M 20 9 Q 22 7 21 11 Q 20 13 19 11" fill="#87CEEB" opacity="0.85" />
          <path d="M 22 10 Q 24 8 23 12 Q 22 14 21 12" fill="#FFB6C1" opacity="0.85" />
          <ellipse cx="13" cy="13" rx="1.5" ry="2" fill="#8B4513" />
          <ellipse cx="19" cy="13" rx="1.5" ry="2" fill="#8B4513" />
          <circle cx="13.5" cy="12.5" r="0.7" fill="#FFFFFF" />
          <circle cx="19.5" cy="12.5" r="0.7" fill="#FFFFFF" />
          <ellipse cx="11" cy="15" rx="2" ry="1" fill="#FFB6C1" opacity="0.6" />
          <ellipse cx="21" cy="15" rx="2" ry="1" fill="#FFB6C1" opacity="0.6" />
          <ellipse cx="16" cy="16" rx="1" ry="0.8" fill="#FFB6C1" />
          <path d="M 14 17 Q 16 18 18 17" stroke="#FF69B4" strokeWidth="0.6" fill="none" strokeLinecap="round" />
          <rect x="12" y="25" width="2" height="5" rx="1" fill="#FFE4E1" />
          <rect x="18" y="25" width="2" height="5" rx="1" fill="#FFE4E1" />
          <ellipse cx="13" cy="29.5" rx="1.5" ry="0.8" fill="#DDA0DD" />
          <ellipse cx="19" cy="29.5" rx="1.5" ry="0.8" fill="#DDA0DD" />
          <path d="M 24 20 Q 26 22 25 25 Q 24 27 26 28" stroke="#FF69B4" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M 24 20 Q 27 21 26 24 Q 25 26 27 27" stroke="#BA55D3" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.7" />
        </UnicornSVG>
      </UnicornSprite>
    </UnicornContainer>
  )
}

export default Unicorn
