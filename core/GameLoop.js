/**
 * How much sooner than its time a frame of a capped loop may come, as the screen's frames do not come exactly: under
 * half a frame of the fastest screens, so a 120 Hz screen shows every fourth frame, not by turns the third and fourth.
 */
const frameJitter = 1000 / 240

export default class GameLoop {
  /** `sceneLoop` runs every frame of the screen, or at most `maxFps` times a second, skipping the frames between. */
  constructor(sceneLoop, { maxFps = Infinity } = {}) {
    this.sceneLoop = sceneLoop
    this.minFrameMs = 1000 / maxFps - frameJitter
    this.lastTimestamp = 0
    this.time = 0
    // the screen's frame asked for, none while stopped or paused, as a paused loop has nothing to do
    this.frameId = null
    this.isRunning = this.isPaused = this.timeStopped = false
  }

  start() {
    if (this.isRunning) return

    this.isRunning = true
    this.isPaused = this.timeStopped = false
    this.lastTimestamp = 0
    this.askFrame()
  }

  stop() {
    if (!this.isRunning) return

    this.cancelFrame()
    this.isRunning = this.isPaused = false
    this.lastTimestamp = 0
    this.time = 0
  }

  pause() {
    if (!this.isRunning || this.isPaused) return

    this.isPaused = true
    this.cancelFrame()
  }

  unpause() {
    if (!this.isRunning || !this.isPaused) return

    this.isPaused = false
    this.lastTimestamp = 0
    this.askFrame()
  }

  askFrame() {
    this.frameId ??= requestAnimationFrame(this.mainLoop)
  }

  cancelFrame() {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId)
    this.frameId = null
  }

  stopTime() {
    this.timeStopped = true
  }

  mainLoop = timestamp => {
    this.frameId = null
    if (!this.isRunning || this.isPaused) return
    this.tick(timestamp)
    if (this.isRunning && !this.isPaused) this.askFrame()
  }

  tick(timestamp) {
    if (this.lastTimestamp === 0)
      this.lastTimestamp = timestamp
    else if (timestamp - this.lastTimestamp < this.minFrameMs) return

    const deltaTime = timestamp - this.lastTimestamp

    this.lastTimestamp = timestamp
    if (!this.timeStopped) this.time += deltaTime

    this.sceneLoop(deltaTime * 0.001, this.time * 0.001) // to seconds
  }
}
