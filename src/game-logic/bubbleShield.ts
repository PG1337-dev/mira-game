import { BubbleShieldState } from '../types/game.types'

export const BUBBLE_DURATION_SECONDS = 60 // 1 minute active
export const BUBBLE_COOLDOWN_SECONDS = 180 // 3 minutes recharge

export function createInitialBubbleShield(): BubbleShieldState {
  return {
    status: 'ready',
    remainingSeconds: 0,
  }
}

/**
 * Activates the protective bubble shield if it is ready.
 * Returns the same state unchanged if already active or on cooldown.
 */
export function activateBubbleShield(state: BubbleShieldState): BubbleShieldState {
  if (state.status !== 'ready') {
    return state
  }
  return {
    status: 'active',
    remainingSeconds: BUBBLE_DURATION_SECONDS,
  }
}

/**
 * Advances the bubble shield timer by 1 second (or custom delta).
 * Active (60s) -> Cooldown (180s) -> Ready (0s).
 */
export function tickBubbleShield(state: BubbleShieldState, deltaSeconds: number = 1): BubbleShieldState {
  if (state.status === 'ready' || deltaSeconds <= 0) {
    return state
  }

  const nextRemaining = state.remainingSeconds - deltaSeconds

  if (state.status === 'active') {
    if (nextRemaining > 0) {
      return { status: 'active', remainingSeconds: nextRemaining }
    }
    return { status: 'cooldown', remainingSeconds: BUBBLE_COOLDOWN_SECONDS }
  }

  // status === 'cooldown'
  if (nextRemaining > 0) {
    return { status: 'cooldown', remainingSeconds: nextRemaining }
  }
  return { status: 'ready', remainingSeconds: 0 }
}

export function isBubbleActive(state: BubbleShieldState): boolean {
  return state.status === 'active' && state.remainingSeconds > 0
}

export function formatShieldTimer(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
