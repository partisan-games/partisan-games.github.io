import imageReady from '/core/io/imageReady.js'
import { canvas2d, ctx } from '/core/io/canvas2d.js'
import { cameraAt } from './Battle.js'
import Meadow, { height, width } from './Meadow.js'
import { promoAt } from './PromoTimeline.js'
import drawPromoLogo from './PromoLogo.js'
import BattleScene from './BattleScene.js'

export default class BattleView {
  constructor(canvas) {
    this.frame = canvas.getContext('2d')
    this.vignette = this.frame.createRadialGradient(width * .45, height * .46, 117, width * .45, height * .46, 285)
    this.vignette.addColorStop(0, '#15212800')
    this.vignette.addColorStop(1, '#15212838')
  }

  async init() {
    const grass = new Image()
    grass.src = '/assets/images/textures/terrain/grass.jpg'
    this.scene = new BattleScene()
    await Promise.all([this.scene.init(), imageReady(grass), document.fonts?.load('28px "Press Start 2P"')])
    this.meadow = new Meadow(ctx, grass)
  }

  render(elapsed) {
    if (!this.meadow || location.hash) return

    const { frame } = this
    const { width: canvasWidth, height: canvasHeight } = frame.canvas
    const { battleTime, showBattle, sceneFade, logoOpacity, fade } = promoAt(elapsed)
    const scale = Math.min(canvasWidth / width, canvasHeight / height)
    if (scale <= 0) return

    const x = (canvasWidth - width * scale) / 2
    const y = (canvasHeight - height * scale) / 2
    frame.save()
    frame.setTransform(scale, 0, 0, scale, x, y)
    frame.beginPath()
    frame.rect(0, 0, width, height)
    frame.clip()
    frame.imageSmoothingEnabled = true
    frame.fillStyle = '#0c1217'
    frame.fillRect(0, 0, width, height)
    if (showBattle) {
      this.drawBattle(battleTime, scale)
      frame.fillStyle = this.vignette
      frame.fillRect(0, 0, width, height)
      if (sceneFade > 0) {
        frame.fillStyle = `rgba(12, 18, 23, ${sceneFade})`
        frame.fillRect(0, 0, width, height)
      }
    }
    if (logoOpacity > 0) {
      frame.fillStyle = `rgba(12, 18, 23, ${logoOpacity})`
      frame.fillRect(0, 0, width, height)
      drawPromoLogo(frame, logoOpacity)
    }

    if (fade > 0) {
      frame.fillStyle = `rgba(12, 18, 23, ${fade})`
      frame.fillRect(0, 0, width, height)
    }

    frame.restore()
  }

  /** Draws the battle at `previewScale`, the preview's pixels to the world's, or as large as the game canvas allows. */
  drawBattle(time, previewScale) {
    this.scene.seek(time)
    // Existing game effects draw on the game canvas; the preview only borrows it while no game is open,
    // and fills no more of it than the preview shows.
    const scale = Math.min(previewScale, canvas2d.width / width, canvas2d.height / height)
    const drawn = [0, 0, Math.ceil(width * scale), Math.ceil(height * scale)]
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(...drawn)
    ctx.scale(scale, scale)
    const camera = cameraAt(time)
    this.meadow.draw(camera, scale)
    this.meadow.drawTufts(camera, time, 4.5, 28)
    this.scene.render()
    this.meadow.drawTufts(camera, time, .65, 4.5)
    ctx.restore()
    this.frame.drawImage(canvas2d, 0, 0, width * scale, height * scale, 0, 0, width, height)
    // the borrowed canvas goes back empty, or the game opened next shows the battle behind its first screen
    ctx.clearRect(...drawn)
  }
}
