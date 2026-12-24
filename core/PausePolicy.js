/**
 * Pauses a running game when the player leaves it: a hidden page, a released mouse lock in a game that locks it, or a
 * phone turned upright in a game that `upright` (the media query of an upright screen) says is played lying sideways.
 * A game paused by turning the phone goes on by itself once the phone lies sideways again; `paused` tells whether the
 * game is paused now, and `resume` lets it go on.
 */
export default class PausePolicy {
  constructor({ usePointerLock, upright = null, pause, paused = () => false, resume = () => {} }) {
    this.pause = pause
    this.paused = paused
    this.resume = resume
    this.upright = upright
    this.turnedAway = false
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.pointerLockEnabled = false
    this.setPointerLockEnabled(usePointerLock)
    upright?.addEventListener('change', this.handleTurn)
  }

  setPointerLockEnabled(enabled) {
    const pointerLockEnabled = Boolean(enabled)
    if (this.pointerLockEnabled === pointerLockEnabled) return
    this.pointerLockEnabled = pointerLockEnabled
    const method = pointerLockEnabled ? 'addEventListener' : 'removeEventListener'
    document[method]('pointerlockchange', this.handleLock)
  }

  handleVisibility = () => {
    if (document.visibilityState === 'hidden') this.pause()
  }

  handleLock = () => {
    if (!document.pointerLockElement) this.pause()
  }

  handleTurn = e => {
    if (e.matches) {
      // a game the player paused himself waits for his Continue
      if (this.paused()) return
      this.pause()
      this.turnedAway = this.paused()
    } else if (this.turnedAway) {
      this.turnedAway = false
      if (this.paused()) this.resume()
    }
  }

  end() {
    document.removeEventListener('visibilitychange', this.handleVisibility)
    this.setPointerLockEnabled(false)
    this.upright?.removeEventListener('change', this.handleTurn)
  }
}
