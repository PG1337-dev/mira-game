/**
 * Calculates the optimal cell size (in px) so the entire maze fits cleanly
 * on iPad (portrait or landscape), phones, and desktop screens without scrolling.
 */
export function computeCellSize(
  viewportWidth: number,
  viewportHeight: number,
  mazeSize: number,
  isTouchLayout: boolean
): number {
  const safeMazeSize = Math.max(5, mazeSize)
  const horizontalPadding = viewportWidth < 768 ? 20 : 48
  const headerAndFooterSpace = isTouchLayout
    ? viewportHeight < 750
      ? 185
      : 215
    : 225

  const availableWidth = Math.max(240, viewportWidth - horizontalPadding)
  const availableHeight = Math.max(240, viewportHeight - headerAndFooterSpace)

  const rawSize = Math.floor(Math.min(availableWidth, availableHeight) / safeMazeSize)
  return Math.max(16, Math.min(44, rawSize))
}

/**
 * Detects touch-capable devices (including modern iPadOS Safari which reports MacIntel + maxTouchPoints > 1).
 */
export function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false
  return (
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    window.matchMedia?.('(pointer: coarse)').matches === true
  )
}
