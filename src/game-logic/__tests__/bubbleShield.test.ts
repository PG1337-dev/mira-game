import { describe, it, expect } from 'vitest'
import {
  BUBBLE_DURATION_SECONDS,
  BUBBLE_COOLDOWN_SECONDS,
  createInitialBubbleShield,
  activateBubbleShield,
  tickBubbleShield,
  isBubbleActive,
  formatShieldTimer,
} from '../bubbleShield'

describe('bubbleShield', () => {
  it('starts ready and activates for 60 seconds (1 minute)', () => {
    const initial = createInitialBubbleShield()
    expect(initial.status).toBe('ready')
    expect(isBubbleActive(initial)).toBe(false)

    const active = activateBubbleShield(initial)
    expect(active.status).toBe('active')
    expect(active.remainingSeconds).toBe(BUBBLE_DURATION_SECONDS)
    expect(isBubbleActive(active)).toBe(true)
  })

  it('transitions from active (60s) -> cooldown (180s) -> ready', () => {
    let state = activateBubbleShield(createInitialBubbleShield())

    // Tick 59 seconds: still active with 1s left
    state = tickBubbleShield(state, 59)
    expect(state).toEqual({ status: 'active', remainingSeconds: 1 })
    expect(isBubbleActive(state)).toBe(true)

    // Cannot re-activate while active
    expect(activateBubbleShield(state)).toEqual(state)

    // Tick 1 more second: enters 180s (3 min) cooldown
    state = tickBubbleShield(state, 1)
    expect(state).toEqual({ status: 'cooldown', remainingSeconds: BUBBLE_COOLDOWN_SECONDS })
    expect(isBubbleActive(state)).toBe(false)

    // Cannot re-activate while on cooldown
    expect(activateBubbleShield(state)).toEqual(state)

    // Tick 179 seconds: still cooling down with 1s left
    state = tickBubbleShield(state, 179)
    expect(state).toEqual({ status: 'cooldown', remainingSeconds: 1 })

    // Tick 1 more second: ready again!
    state = tickBubbleShield(state, 1)
    expect(state).toEqual({ status: 'ready', remainingSeconds: 0 })

    // Can activate again!
    const reactivated = activateBubbleShield(state)
    expect(reactivated.status).toBe('active')
    expect(reactivated.remainingSeconds).toBe(60)
  })

  it('formats timer cleanly as M:SS', () => {
    expect(formatShieldTimer(60)).toBe('1:00')
    expect(formatShieldTimer(180)).toBe('3:00')
    expect(formatShieldTimer(5)).toBe('0:05')
    expect(formatShieldTimer(0)).toBe('0:00')
  })
})
