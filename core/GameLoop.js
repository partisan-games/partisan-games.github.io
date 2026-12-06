/** How much sooner than its time a frame of a capped loop may come, as the screen's frames do not come exactly. */
const frameJitter = 1000 / 120

export default class GameLoop {
  /** `sceneLoop` runs every frame of the screen, or at most `maxFps` times a second, skipping the frames between. */
  constructor(sceneLoop, { maxFps = Infinity } = {}) {
    this.sceneLoop = sceneLoop
    this.minFrameMs = 1000 / maxFps - frameJitter
    this.lastTimestamp = 0
    this.time = 0
    this.loopId = null
    this.isPaused = this.timeStopped = false
  }

  get isRunning() {
    return this.loopId !== null
  }

  start() {
    if (this.isRunning) return

    this.isPaused = this.timeStopped = false
    this.lastTimestamp = 0
    this.loopId = requestAnimationFrame(this.mainLoop)
  }

  stop() {
    if (!this.isRunning) return

    cancelAnimationFrame(this.loopId)
    this.isPaused = false
    this.loopId = null
    this.lastTimestamp = 0
    this.time = 0
  }

  pause() {
    if (!this.isRunning || this.isPaused) return

    this.isPaused = true
  }

  unpause() {
    if (!this.isRunning || !this.isPaused) return

    this.isPaused = false
    this.lastTimestamp = 0
  }

  stopTime() {
    this.timeStopped = true
  }

  mainLoop = timestamp => {
    if (!this.isRunning) return
    if (!this.isPaused) this.tick(timestamp)
    if (this.isRunning) this.loopId = requestAnimationFrame(this.mainLoop)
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
