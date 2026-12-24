import { gameplayInputAllowed, hasBlockingUi } from './inputContext.js'
import { icons } from './icons.js'
import { keyCode } from './keys.js'
import { displayArea, pointOnDisplay } from './display.js'

const css = /* css */`
  .joystick, .button-container {
    position: fixed;
    bottom: var(--edge);
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    touch-action: none;
    z-index: var(--z-top);
  }
  /* they do nothing while a window is open, so they do not cover its text either */
  body:has(#modal > *) :is(.joystick, .button-container) {
    visibility: hidden;
  }
  /* the ring a thumb drives with: faint at rest in the corner, under the thumb wherever it touches the left half */
  .joystick {
    left: var(--edge);
    width: calc(var(--touch-size) * 2);
    height: calc(var(--touch-size) * 2);
    box-sizing: border-box;
    border-radius: 50%;
    background: var(--touch-fill);
    border: var(--touch-border);
    outline: var(--touch-outline);
    opacity: .4;
    pointer-events: none;
  }
  /* the arrows in one row in the middle of the bottom edge, between the corners (owner) */
  .joystick.arrow-pad.centered {
    left: 50%;
    translate: -50% 0;
    grid-template-columns: none;
    grid-template-rows: none;
    grid-auto-flow: column;
  }
  /* the cross of four arrows, kept in reserve for a game that asks for it (owner) */
  .joystick.arrow-pad {
    width: auto;
    height: auto;
    border: none;
    outline: none;
    border-radius: 0;
    background: none;
    opacity: 1;
    pointer-events: auto;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 4px;
  }
  .joystick.held {
    opacity: 1;
    bottom: auto;
    translate: -50% -50%;
  }
  .joystick-knob {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(var(--touch-size) * .8);
    height: calc(var(--touch-size) * .8);
    translate: -50% -50%;
    border-radius: 50%;
    background: var(--touch-pressed);
    border: var(--touch-border);
  }
  .joystick-btn, .game-btn {
    background: var(--touch-fill);
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--touch-size);
    width: var(--touch-size);
    border: var(--touch-border);
    outline: var(--touch-outline);
    -webkit-tap-highlight-color: transparent;
    padding: 0;
  }
  .joystick-btn:hover,
  .game-btn:hover,
  .joystick-btn:active,
  .game-btn:active,
  .joystick-btn.held,
  .game-btn.held {
    background: var(--touch-pressed);
  }
  .joystick-btn {
    border-radius: var(--radius);
    transition: all 0.1s ease;
  }
  .game-btn {
    border-radius: 50%;
  }
  /* a second fire button over the ring, so the left thumb fires while the right one aims */
  .game-btn.left-fire {
    position: fixed;
    left: calc(var(--edge) + var(--touch-size) * .5);
    bottom: calc(var(--edge) * 2 + var(--touch-size) * 2);
    z-index: var(--z-top);
    touch-action: none;
  }
  body:has(#modal > *) .left-fire {
    visibility: hidden;
  }
  .joystick-btn .icon-art, .game-btn .icon-art {
    width: 85%;
    height: 85%;
  }
  .button-container {
    display: flex;
    right: var(--edge);
    gap: var(--edge);
  }
  /* beside the ring, buttons that do not fit in one row wrap into rows above, so the two never overlap */
  .joystick ~ .button-container {
    flex-wrap: wrap-reverse;
    justify-content: flex-end;
    max-width: calc(var(--screen-width) - var(--edge) * 3 - var(--touch-size) * 2 - 8px);
  }
  /* what stands in the same corner, as the second player's controls, goes above the touch buttons, however many rows they take */
  .button-container ~ .bottom-right {
    bottom: calc(var(--edge) * 2 + var(--touch-buttons-height, var(--touch-size)) + 8px);
  }
`

const directions = ['up', 'down', 'left', 'right']

/** Where each arrow of the cross in reserve stands. */
const arrowPlaces = { up: { row: 1, col: 2 }, down: { row: 2, col: 2 }, left: { row: 2, col: 1 }, right: { row: 2, col: 3 } }

/**
 * The share of the ring's radius a thumb must push before a way counts as held, and past which it is at the ring's
 * edge, where a body that can runs.
 */
const stickReach = { dead: .3, edge: .95 }

/** The game buttons a touch screen can show, in their order; a game names the icon of each, the jump has its own. */
const buttonKeys = ['jump', 'run', 'crouch', 'strafeLeft', 'strafeRight', 'attack', 'attack2', 'special']
const defaultIcons = { jump: icons.jump }

export default class Touch {
  /**
   * `arrows` are the ways of the ring a game uses: one it does not use stays off, however the thumb pushes. A game
   * with `arrowPad` shows the cross of arrows kept in reserve instead of the ring, only the arrows it uses, or with
   * `centerArrows` those arrows in one row in the middle of the bottom edge; one with `leftFire` has a second fire
   * button over the ring.
   */
  constructor({ useJoystick, arrows = directions, buttonDict, enabled = true, toggleRun = false, arrowPad = false,
    centerArrows = false, leftFire = false }) {
    this.arrows = arrows
    this.arrowPad = arrowPad
    this.centerArrows = centerArrows
    this.leftFire = leftFire
    /**
     * How far the thumb pushes the ring each way past its dead middle, `x` and `y` from -1 to 1, down and right
     * positive; null while it is free.
     */
    this.stick = null
    this.stickPush = 0
    this.stickFinger = null
    this.up = false
    this.down = false
    this.left = false
    this.right = false
    this.jump = false
    this.run = false
    this.crouch = false
    this.strafeLeft = false
    this.strafeRight = false
    this.attack = false
    this.attack2 = false
    this.special = false
    this.useJoystick = useJoystick
    this.buttonDict = buttonDict
    this.toggleRun = toggleRun
    this.presses = new Map()
    this.enabled = false
    this.setEnabled(enabled)
  }

  setEnabled(enabled) {
    if (this.enabled === enabled) return
    this.enabled = enabled
    const method = enabled ? 'addEventListener' : 'removeEventListener'
    window[method]('blur', this.reset)
    document[method]('visibilitychange', this.reset)
    document[method]('game-input-reset', this.reset)
    if (this.useJoystick && !this.arrowPad) {
      document[method]('pointerdown', this.stickDown)
      document[method]('pointermove', this.stickMove)
      document[method]('pointerup', this.stickUp)
      document[method]('pointercancel', this.stickUp)
    }

    if (!enabled) {
      this.reset()
      this.joystick?.remove()
      this.joystick = null
      this.knob = null
      this.leftFireButton?.remove()
      this.leftFireButton = null
      this.buttonsResize?.disconnect()
      this.buttonsResize = null
      this.buttonContainer?.remove()
      this.buttonContainer = null
      document.documentElement.style.removeProperty('--touch-buttons-height')
      this.style?.remove()
      this.style = null
      this.presses.clear()
      return
    }

    this.style = document.createElement('style')
    this.style.textContent = css
    document.head.appendChild(this.style)
    if (this.useJoystick) this.addJoystick()
    if (this.buttonDict) this.addGameButtons(this.buttonDict)
  }

  setMode(mode) {
    if (!['mouse', 'screen'].includes(mode)) throw new Error(`Unknown touch control mode: ${mode}`)
    this.setEnabled(mode === 'screen')
  }

  get controlsPressed() {
    return this.up || this.down || this.left || this.right
  }

  get keyPressed() {
    return this.controlsPressed || this.jump || this.run || this.crouch || this.strafeLeft || this.strafeRight
      || this.attack || this.attack2 || this.special
  }

  /** Whether the thumb pushes the ring to its edge, where a body that can runs. */
  get stickAtEdge() {
    return Boolean(this.stick && this.stickPush >= stickReach.edge)
  }

  addJoystick() {
    this.joystick = document.createElement('div')
    this.joystick.className = 'joystick'
    document.body.appendChild(this.joystick)
    if (this.arrowPad) {
      this.joystick.classList.add('arrow-pad')
      this.joystick.classList.toggle('centered', this.centerArrows)
      directions.filter(way => this.arrows.includes(way)).forEach(way => this.addArrow(way))
      return
    }
    this.knob = document.createElement('div')
    this.knob.className = 'joystick-knob'
    this.joystick.appendChild(this.knob)
    if (this.leftFire) {
      this.leftFireButton = document.createElement('button')
      this.leftFireButton.className = 'game-btn left-fire'
      this.leftFireButton.innerHTML = icons.shoot
      this.addBtnEvents(this.leftFireButton, 'attack')
      document.body.appendChild(this.leftFireButton)
    }
  }

  addArrow(way) {
    const element = document.createElement('button')
    element.className = 'joystick-btn'
    element.innerHTML = icons[way]
    if (!this.centerArrows) Object.assign(element.style, { gridRow: arrowPlaces[way].row, gridColumn: arrowPlaces[way].col })
    this.addBtnEvents(element, way)
    this.joystick.appendChild(element)
  }

  /** The ring's radius in pixels, as it is drawn; a thumb's width where nothing is drawn. */
  get stickRadius() {
    return this.joystick?.offsetWidth / 2 || 60
  }

  /** A finger that touches the left half of the game, where no control stands, takes the ring there. */
  stickDown = event => {
    if (!this.enabled || event.pointerType !== 'touch' || this.stickFinger || hasBlockingUi()
      || !gameplayInputAllowed(event.target)) return
    const { x, y } = pointOnDisplay(event)
    if (x >= displayArea().width / 2) return
    this.stickFinger = { id: event.pointerId, x: event.clientX, y: event.clientY }
    this.joystick.classList.add('held')
    Object.assign(this.joystick.style, { left: `${x}px`, top: `${y}px` })
    this.push(0, 0)
  }

  stickMove = event => {
    const finger = this.stickFinger
    if (event.pointerId !== finger?.id) return
    const radius = this.stickRadius
    this.push((event.clientX - finger.x) / radius, (event.clientY - finger.y) / radius)
  }

  stickUp = event => {
    if (event.pointerId !== this.stickFinger?.id) return
    this.releaseStick()
  }

  /** Pushes the ring `x` and `y` of its radius, as far as its edge, and holds the ways that push reaches. */
  push(pushX, pushY) {
    const length = Math.hypot(pushX, pushY)
    const x = length > 1 ? pushX / length : pushX, y = length > 1 ? pushY / length : pushY
    const past = value => Math.sign(value) * Math.max(0, Math.abs(value) - stickReach.dead) / (1 - stickReach.dead)
    this.stick = { x: past(x), y: past(y) }
    this.stickPush = Math.min(1, length)
    const held = { up: -y, down: y, left: -x, right: x }
    for (const way of directions) this[way] = this.arrows.includes(way) && held[way] > stickReach.dead
    // the knob is .8 of the ring's radius across, so 125 % of it reaches the ring's edge
    this.knob.style.translate = `calc(-50% + ${x * 125}%) calc(-50% + ${y * 125}%)`
  }

  releaseStick() {
    this.stickFinger = null
    this.stick = null
    this.stickPush = 0
    for (const way of directions) this[way] = false
    if (!this.knob) return
    this.joystick.classList.remove('held')
    this.joystick.style.left = this.joystick.style.top = ''
    this.knob.style.translate = ''
  }

  addGameButtons(buttonDict) {
    this.buttonContainer = document.createElement('div')
    this.buttonContainer.className = 'button-container'
    document.body.appendChild(this.buttonContainer)
    this.buttonsResize = new ResizeObserver(this.fitCorner)
    this.buttonsResize.observe(this.buttonContainer)

    Object.keys(buttonDict)
      .filter(key => buttonKeys.includes(key))
      .forEach(key => this.addButton(key, buttonDict[key] || defaultIcons[key] || ''))
  }

  addButton(key, icon) {
    const element = document.createElement('button')
    element.innerHTML = icon
    element.classList.add('game-btn')

    this.addBtnEvents(element, key)
    this.buttonContainer.appendChild(element)
  }

  /**
   * Whether the button of `key` turns its action on and off at each tap: crouching, which a thumb that drives cannot
   * hold, and running where the game asks.
   */
  toggles(key) {
    return key === 'crouch' || (key === 'run' && this.toggleRun)
  }

  addBtnEvents = (element, key) => {
    const held = new Set()
    const toggles = this.toggles(key)
    this.presses.set(element, { key, held })
    const update = () => {
      if (toggles) element.classList.toggle('held', this[key])
      else this[key] = [...this.presses.values()].some(item => item.key === key && item.held.size)
    }
    const pointer = (down, e) => {
      if (!this.enabled || (down && hasBlockingUi())) return
      e.preventDefault()
      e.stopPropagation()
      const pointerId = e.pointerId ?? 'pointer'
      if (down) {
        if (held.has(pointerId)) return
        held.add(pointerId)
        if (toggles) this[key] = !this[key]
      } else held.delete(pointerId)
      update()
    }

    element.addEventListener('pointerdown', e => pointer(true, e))
    for (const type of ['pointerup', 'pointerleave', 'pointercancel'])
      element.addEventListener(type, e => pointer(false, e))
    element.addEventListener('keydown', e => {
      if (!this.enabled || !['Space', 'Enter'].includes(keyCode(e)) || hasBlockingUi()) return
      e.preventDefault()
      e.stopPropagation()
      if (held.has(keyCode(e))) return
      held.add(keyCode(e))
      if (toggles) this[key] = !this[key]
      update()
    })
    element.addEventListener('keyup', e => {
      if (!['Space', 'Enter'].includes(keyCode(e))) return
      e.preventDefault()
      e.stopPropagation()
      held.delete(keyCode(e))
      update()
    })
    element.addEventListener('blur', () => {
      held.clear(); update()
    })
    element.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation()
    })
    // a held button is a long press, which opens the browser's menu instead of moving on
    element.addEventListener('contextmenu', e => e.preventDefault())
  }

  /**
   * Shows as pressed each button whose key `held(key)` finds held another way, as on the keyboard, and the free ring
   * pushed the ways held there.
   */
  showHeld(held) {
    for (const [element, { key }] of this.presses)
      element.classList.toggle('held', Boolean(held(key) || (this.toggles(key) && this[key])))
    if (!this.knob || this.stickFinger) return
    const way = (more, less) => (held(more) ? 1 : 0) - (held(less) ? 1 : 0)
    const x = way('right', 'left'), y = way('down', 'up')
    this.knob.style.translate = x || y ? `calc(-50% + ${x * 90}%) calc(-50% + ${y * 90}%)` : ''
  }

  /** Tells the corner how tall the buttons are now, as their rows change with the screen width. */
  fitCorner = ([entry]) => {
    document.documentElement.style.setProperty('--touch-buttons-height', `${entry.contentRect.height}px`)
  }

  reset = () => {
    this.releaseStick()
    for (const [element, { key, held }] of this.presses) {
      held.clear()
      this[key] = false
      if (this.toggles(key)) element.classList.remove('held')
    }
  }

  end() {
    this.setEnabled(false)
  }
}
