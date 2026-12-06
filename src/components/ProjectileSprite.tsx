import styled, { keyframes } from 'styled-components'
import { Projectile } from '../types/game.types'

const spinPulse = keyframes`
  0%, 100% {
    transform: scale(0.92) rotate(0deg);
  }
  50% {
    transform: scale(1.12) rotate(180deg);
  }
`

const ProjectileContainer = styled.div<{ x: number; y: number; cellSize: number }>`
  position: absolute;
  top: 0;
  left: 0;
  width: ${props => props.cellSize}px;
  height: ${props => props.cellSize}px;
  transform: translate(${props => props.x * props.cellSize}px, ${props => props.y * props.cellSize}px);
  transition: transform 0.24s linear;
  z-index: 14;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`

const Orb = styled.div<{ kind: 'fire' | 'ice'; isFriendly: boolean; cellSize: number }>`
  width: ${props => Math.max(14, Math.round(props.cellSize * 0.58))}px;
  height: ${props => Math.max(14, Math.round(props.cellSize * 0.58))}px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${props => Math.max(11, Math.round(props.cellSize * 0.44))}px;
  border: ${props => (props.isFriendly ? '2px solid #fde047' : 'none')};
  background: ${props =>
    props.kind === 'fire'
      ? 'radial-gradient(circle, #fef08a 0%, #f97316 55%, #dc2626 100%)'
      : 'radial-gradient(circle, #ffffff 0%, #7dd3fc 55%, #0284c7 100%)'};
  box-shadow: ${props =>
    props.isFriendly
      ? '0 0 12px #fde047, 0 0 20px rgba(253, 224, 71, 0.85)'
      : props.kind === 'fire'
      ? '0 0 12px #f97316, 0 0 22px rgba(220, 38, 38, 0.8)'
      : '0 0 12px #7dd3fc, 0 0 22px rgba(56, 189, 248, 0.85)'};
  animation: ${spinPulse} 0.9s linear infinite;
`

interface ProjectileSpriteProps {
  projectile: Projectile
  cellSize: number
}

function ProjectileSprite({ projectile, cellSize }: ProjectileSpriteProps) {
  return (
    <ProjectileContainer x={projectile.x} y={projectile.y} cellSize={cellSize}>
      <Orb kind={projectile.kind} isFriendly={projectile.owner === 'companion'} cellSize={cellSize}>
        {projectile.kind === 'fire' ? '🔥' : '❄️'}
      </Orb>
    </ProjectileContainer>
  )
}

export default ProjectileSprite
