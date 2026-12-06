import { useRef, useEffect, useCallback } from 'react'
import styled from 'styled-components'
import { BubbleShieldState, Direction } from '../types/game.types'
import { formatShieldTimer } from '../game-logic/bubbleShield'

const ControlsWrapper = styled.div<{ side: 'right' | 'left' }>`
  position: fixed;
  bottom: max(18px, env(safe-area-inset-bottom, 18px));
  ${props => (props.side === 'right' ? 'right: max(18px, env(safe-area-inset-right, 18px));' : 'left: max(18px, env(safe-area-inset-left, 18px));')}
  z-index: 200;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
`

const DPadGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 62px);
  grid-template-rows: repeat(3, 62px);
  gap: 6px;
  padding: 10px;
  border-radius: 24px;
  background: rgba(12, 16, 36, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 2px solid rgba(0, 240, 255, 0.35);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.45), 0 0 20px rgba(0, 240, 255, 0.18);

  @media (max-width: 520px) {
    grid-template-columns: repeat(3, 52px);
    grid-template-rows: repeat(3, 52px);
    gap: 5px;
    padding: 8px;
  }
`

const ArrowButton = styled.button`
  width: 100%;
  height: 100%;
  border-radius: 16px;
  border: 2px solid rgba(56, 189, 248, 0.7);
  background: linear-gradient(145deg, rgba(56, 189, 248, 0.25), rgba(244, 114, 182, 0.22));
  color: #ffffff;
  font-size: 26px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35), inset 0 0 10px rgba(255, 255, 255, 0.12);
  transition: transform 0.08s ease, background 0.1s ease, box-shadow 0.1s ease;

  &:active {
    transform: scale(0.92);
    background: linear-gradient(145deg, rgba(56, 189, 248, 0.6), rgba(244, 114, 182, 0.55));
    box-shadow: 0 0 20px rgba(56, 189, 248, 0.8);
  }
`

const CenterDot = styled.button`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.75);
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;

  &:active {
    transform: scale(0.92);
  }
`

const ShieldTouchButton = styled.button<{ status: 'ready' | 'active' | 'cooldown' }>`
  width: 100%;
  padding: 10px 14px;
  border-radius: 16px;
  border: 2px solid
    ${props =>
      props.status === 'active'
        ? '#f472b6'
        : props.status === 'ready'
        ? '#38bdf8'
        : 'rgba(148, 163, 184, 0.35)'};
  background: ${props =>
    props.status === 'active'
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.55), rgba(244, 114, 182, 0.55))'
      : props.status === 'ready'
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.35), rgba(192, 132, 252, 0.35))'
      : 'rgba(15, 23, 42, 0.65)'};
  color: ${props => (props.status === 'cooldown' ? '#94a3b8' : '#ffffff')};
  font-size: 16px;
  font-weight: 800;
  cursor: ${props => (props.status === 'ready' ? 'pointer' : 'default')};
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: ${props =>
    props.status === 'ready'
      ? '0 0 18px rgba(56, 189, 248, 0.5)'
      : props.status === 'active'
      ? '0 0 20px rgba(244, 114, 182, 0.65)'
      : 'none'};
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
`

interface TouchControlsProps {
  onMove: (direction: Direction) => void
  side: 'right' | 'left'
  onToggleSide: () => void
  bubbleShield: BubbleShieldState
  onActivateBubble: () => void
  disabled?: boolean
}

function TouchControls({
  onMove,
  side,
  onToggleSide,
  bubbleShield,
  onActivateBubble,
  disabled = false,
}: TouchControlsProps) {
  const holdTimerRef = useRef<number | null>(null)
  const repeatIntervalRef = useRef<number | null>(null)
  const onMoveRef = useRef(onMove)

  useEffect(() => {
    onMoveRef.current = onMove
  }, [onMove])

  const stopHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current)
      holdTimerRef.current = null
    }
    if (repeatIntervalRef.current !== null) {
      window.clearInterval(repeatIntervalRef.current)
      repeatIntervalRef.current = null
    }
  }, [])

  useEffect(() => {
    return stopHold
  }, [stopHold])

  const startHold = (direction: Direction) => (e: React.PointerEvent) => {
    e.preventDefault()
    if (disabled) return
    stopHold()
    onMoveRef.current(direction)
    holdTimerRef.current = window.setTimeout(() => {
      repeatIntervalRef.current = window.setInterval(() => {
        onMoveRef.current(direction)
      }, 135)
    }, 180)
  }

  const shieldLabel =
    bubbleShield.status === 'ready'
      ? '🫧 ПУЗЫРЬ'
      : bubbleShield.status === 'active'
      ? `🫧 ${formatShieldTimer(bubbleShield.remainingSeconds)}`
      : `⏳ ${formatShieldTimer(bubbleShield.remainingSeconds)}`

  return (
    <ControlsWrapper side={side} aria-label="On-screen arrow controls">
      <ShieldTouchButton
        type="button"
        status={bubbleShield.status}
        onClick={onActivateBubble}
        disabled={disabled || bubbleShield.status !== 'ready'}
      >
        {shieldLabel}
      </ShieldTouchButton>
      <DPadGrid>
        <div />
        <ArrowButton
          type="button"
          aria-label="Move Up"
          onPointerDown={startHold('up')}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▲
        </ArrowButton>
        <div />

        <ArrowButton
          type="button"
          aria-label="Move Left"
          onPointerDown={startHold('left')}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ◀
        </ArrowButton>
        <CenterDot
          type="button"
          onClick={onToggleSide}
          title={side === 'right' ? 'Перенести влево' : 'Перенести вправо'}
          aria-label="Switch D-pad side"
        >
          ⇄
        </CenterDot>
        <ArrowButton
          type="button"
          aria-label="Move Right"
          onPointerDown={startHold('right')}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▶
        </ArrowButton>

        <div />
        <ArrowButton
          type="button"
          aria-label="Move Down"
          onPointerDown={startHold('down')}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
        >
          ▼
        </ArrowButton>
        <div />
      </DPadGrid>
    </ControlsWrapper>
  )
}

export default TouchControls
