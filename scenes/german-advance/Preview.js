import { icons } from '/core/io/icons.js'
import GameLoop from '/core/GameLoop.js'
import { isHandheld } from '/config.js'
import { HANDHELD_FPS } from '/core/constants.js'

/**
 * Plays the battle on the home page while it is in view, not paused and no game is open; the menu is kept while a
 * game runs, so the preview lives as long as the page and only stops then.
 */
export default function showBattlePreview(preview) {
  const canvas = preview.querySelector('canvas')
  const button = preview.querySelector('button')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reducedMotion.matches
  let visible = false
  let view, loading, failed = false
  let elapsed = .4
  // a phone draws it as seldom as it draws the games, the battle as fast
  const loop = new GameLoop(dt => {
    elapsed += dt
    view.render(elapsed)
  }, { maxFps: isHandheld ? HANDHELD_FPS : Infinity })

  function resize() {
    const width = Math.min(1280, Math.round(preview.clientWidth * Math.min(devicePixelRatio, 2)))
    if (!width || width === canvas.width) return

    canvas.width = width
    canvas.height = Math.round(width * 9 / 16)
    view?.render(elapsed)
  }

  function update() {
    // only its icon, so that on a phone it covers little of the battle (owner)
    button.innerHTML = paused ? icons.start : icons.pause
    button.ariaLabel = button.title = paused ? 'Play animation' : 'Pause animation'
    // nothing to pause before the battle is drawn; one who paused it before, as reduced motion does, can play it
    button.hidden = failed || (!view && !paused)
    if (!visible || paused || document.hidden || !preview.isConnected || location.hash) {
      loop.stop()
      return
    }

    if (view) {
      loop.start()
      return
    }

    loading ??= import('./BattleView.js').then(async({ default: BattleView }) => {
      const presentation = new BattleView(canvas)
      await presentation.init()
      view = presentation
      resize()
      view.render(elapsed)
      canvas.hidden = false
      update()
    }).catch(() => {
      failed = true
      button.hidden = true
    })
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  const size = new ResizeObserver(resize)
  intersection.observe(preview)
  size.observe(preview)
  button.addEventListener('click', () => {
    paused = !paused
    update()
  })
  reducedMotion.addEventListener('change', event => {
    paused = event.matches
    update()
  })
  document.addEventListener('visibilitychange', update)
  window.addEventListener('hashchange', update)
  update()
}
