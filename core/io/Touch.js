import { hasBlockingUi } from './inputContext.js'
import { icons } from './icons.js'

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
  .joystick {
    left: var(--edge);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 4px;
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
  .joystick-btn .icon-art, .game-btn .icon-art {
    width: 85%;
    height: 85%;
  }
  .button-container {
    display: flex;
    right: var(--edge);
    gap: var(--edge);
  }
  /* beside the arrows, buttons that do not fit in one row wrap into rows above, so the two never overlap */
  .joystick ~ .button-container {
    flex-wrap: wrap-reverse;
    justify-content: flex-end;
    max-width: calc(100vw - var(--edge) * 3 - var(--touch-size) * 3 - 8px);
  }
  /* what stands in the same corner, as the second player's controls, goes above the touch buttons, however many rows they take */
  .button-container ~ .bottom-right {
    bottom: calc(var(--edge) * 2 + var(--touch-buttons-height, var(--touch-size)) + 8px);
  }
`

const arrowsData = [
  { key: 'up', row: 1, col: 2 },
  { key: 'down', row: 2, col: 2 },
  { key: 'left', row: 2, col: 1 },
  { key: 'right', row: 2, col: 3 }
]

/** The game buttons a touch screen can show, in their order; a game names the icon of each, the jump has its own. */
const buttonKeys = ['jump', 'run', 'crouch', 'strafeLeft', 'strafeRight', 'attack', 'attack2', 'special']
const defaultIcons = { jump: icons.jump }

export default class Touch {
  /** `arrows` are the joystick's arrows a game uses: one it does not use is left out, not shown dead. */
  constructor({ useJoystick, arrows = arrowsData.map(({ key }) => key), buttonDict, enabled = true, toggleRun = false }) {
    this.arrows = arrows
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

    if (!enabled) {
      this.reset()
      this.joystick?.remove()
      this.joystick = null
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

  addJoystick() {
    this.joystick = document.createElement('div')
    this.joystick.className = 'joystick'

    arrowsData.filter(({ key }) => this.arrows.includes(key)).forEach(data => this.addArrow(data))
    document.body.appendChild(this.joystick)
  }

  addArrow(data) {
    const element = document.createElement('button')
    element.className = 'joystick-btn'
    element.innerHTML = icons[data.key]
    Object.assign(element.style, {
      gridRow: data.row,
      gridColumn: data.col,
    })

    this.addBtnEvents(element, data.key)
    this.joystick.appendChild(element)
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

  addBtnEvents = (element, key) => {
    const held = new Set()
    const toggleRun = key === 'run' && this.toggleRun
    this.presses.set(element, { key, held })
    const update = () => {
      if (toggleRun) element.classList.toggle('held', this.run)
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
        if (toggleRun) this.run = !this.run
      } else held.delete(pointerId)
      update()
    }

    element.addEventListener('pointerdown', e => pointer(true, e))
    for (const type of ['pointerup', 'pointerleave', 'pointercancel'])
      element.addEventListener(type, e => pointer(false, e))
    element.addEventListener('keydown', e => {
      if (!this.enabled || !['Space', 'Enter'].includes(e.code) || hasBlockingUi()) return
      e.preventDefault()
      e.stopPropagation()
      if (held.has(e.code)) return
      held.add(e.code)
      if (toggleRun) this.run = !this.run
      update()
    })
    element.addEventListener('keyup', e => {
      if (!['Space', 'Enter'].includes(e.code)) return
      e.preventDefault()
      e.stopPropagation()
      held.delete(e.code)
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

  /** Shows as pressed each button whose key `held(key)` finds held another way, as on the keyboard. */
  showHeld(held) {
    for (const [element, { key }] of this.presses)
      element.classList.toggle('held', Boolean(held(key) || (key === 'run' && this.toggleRun && this.run)))
  }

  /** Tells the corner how tall the buttons are now, as their rows change with the screen width. */
  fitCorner = ([entry]) => {
    document.documentElement.style.setProperty('--touch-buttons-height', `${entry.contentRect.height}px`)
  }

  reset = () => {
    for (const [element, { key, held }] of this.presses) {
      held.clear()
      this[key] = false
      if (key === 'run' && this.toggleRun) element.classList.remove('held')
    }
  }

  end() {
    this.setEnabled(false)
  }
}
