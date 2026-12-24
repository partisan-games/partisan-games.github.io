import { icons } from '/core/io/icons.js'
import { admission } from '/core/io/admission.js'
import config, { isHandheld, isTouchScreen } from '/config.js'
import Controls from '../ui/Controls.js'
import Report from './Report.js'
import { currentStyleClasses, setUiStyle, styleChoices, uiStyleChoice, chooseUiStyle, onStyleChange } from './styles.js'
import Sound from '/core/io/audio/SoundSource.js'
import { setVolume } from './settings.js'
import { resetGameplayInput, hasBlockingUi } from '/core/io/inputContext.js'
import { uiTexts } from './texts.js'
import { mainMenuButton } from './components.js'

export { mainMenuButton } from './components.js'

const elementUI = document.getElementById('ui')
const modalElement = document.getElementById('modal')
/** The windows that show a result: the end of a game and the end of a round. */
const resultScreens = new Set(['end', 'round'])

// the UI that last drew into each shared element; a game ended late must not wipe the next game's screen
const drawnBy = new Map([[elementUI, null], [modalElement, null]])

/**
 * Marks each control in `screen` that starts a paid game (`data-paid`); the tokens show only on the home page, not on
 * the buttons (owner). With `left` none, they are disabled; an unknown pocket, `null`, leaves them working, as it is
 * not empty.
 */
export function markPaid(screen, left) {
  const paid = [...screen.querySelectorAll('[data-paid]')]
  for (const element of paid) {
    element.classList.add('paid')
    const control = element.matches('button, input') ? element : element.querySelector('button, input')
    if (control) control.disabled = left === 0
  }
}

/** The window a game starts with: its one-sentence task, the game's own `choices` if it has any, and the Start button. */
/** The most characters a game's goal on the start screen has (owner). */
export const maxGoalLength = 80

const controlModes = choice => choice ? /* html */`<fieldset class="mode-choice" aria-label="${choice.legend}">
  <label><input type="radio" name="controlMode" value="mouse" ${choice.default === 'mouse' ? 'checked' : ''}> ${choice.mouse}</label>
  <label><input type="radio" name="controlMode" value="screen" ${choice.default === 'screen' ? 'checked' : ''}> ${choice.screen}</label>
</fieldset>` : ''

export const startScreen = ({ container, button }, { goal, startText, controlModeChoice, choices = '' }) => /* html */`
  <div class="central-screen flex-column ${container}" id="start-screen">
    <p>${goal}</p>
    ${choices}
    ${controlModes(controlModeChoice)}
    <button class="${button}" id="start" data-paid><span class="icon">${icons.start}</span> ${startText}</button>
    ${isHandheld ? '' : /* html */`<p class="key-hint">${uiTexts.fullScreenHint}</p>`}
  </div>
`

/**
 * A start screen where selecting a picture starts the game with that choice; a game's own other choices, markup in
 * `options`, stand above the pictures.
 */
export const pictureChoiceScreen = ({ container }, { title, goal, choices, options = '', controlModeChoice, layout = '' }) => /* html */`
  <div class="central-screen flex-column ${container}" id="start-screen">
    ${goal ? `<p>${goal}</p>` : ''}
    <h2>${title}</h2>
    ${options}
    ${controlModes(controlModeChoice)}
    <div class="game-screen-select aircraft-select ${layout}">
      ${choices.map(({ id, name, image, alt = name }) => /* html */`
        <label data-paid>
          <input type="image" id="${id}" src="${image}" alt="${alt}">
          <span>${name}</span>
        </label>
      `).join('')}
    </div>
  </div>
`

/**
 * The window Esc opens, Continue at its bottom (owner, 2026-12-06). Playing again opens the start screen, whose Start
 * takes the token.
 */
export const pauseScreen = ({ container, button }) => /* html */`
  <div class="central-screen flex-column ${container}">
    <h3 class="olive">Game paused</h3>
    ${mainMenuButton(button)}
    <button class="${button}" id="settings"><span class="icon">${icons.settings}</span> Settings</button>
    <button class="${button}" id="play-again"><span class="icon">${icons.replay}</span> Play again</button>
    <button class="${button}" id="continue"><span class="icon">${icons.continue}</span> Continue</button>
  </div>
`

/** Shared by every game; more settings join the volume here. */
export const settingsScreen = ({ container, button }) => /* html */`
  <div class="central-screen flex-column ${container}">
    <h3 class="olive"><span class="icon">${icons.settings}</span> Settings</h3>
    ${mainMenuButton(button)}
    <label for="volume">Volume</label>
    <input type="range" id="volume" min="0" max="100" step="5" value="${Math.round(config.volume * 100)}">
    <label for="ui-style">UI style</label>
    <select id="ui-style">
      ${Object.entries(styleChoices).map(([value, name]) => `<option value="${value}" ${value === uiStyleChoice() ? 'selected' : ''}>${name}</option>`).join('')}
    </select>
    <button class="${button}" id="settings-back"><span class="icon">${icons.back}</span> Back</button>
  </div>
`

/** The heading and words of a lost game. */
export const defeatOutcome = text =>
  `<h3 class="red"><span class="icon">${icons.defeat}</span> Game over</h3>${text ? `<p>${text}</p>` : ''}`

/** The heading and words of a won game. */
export const victoryOutcome = (text, title = 'Pobeda!') =>
  `<h3 class="olive"><span class="icon">${icons.victory}</span> ${title}</h3>${text ? `<p>${text}</p>` : ''}`

/** The window a game ends with: its `outcome`, and playing again, which opens the start screen as in `pauseScreen`. */
export const endScreen = ({ container, button }, { outcome }) => /* html */`
  <div class="central-screen flex-column ${container}">
    ${outcome}
    ${mainMenuButton(button)}
    <button class="${button}" id="play-again"><span class="icon">${icons.replay}</span> Play again</button>
  </div>
`

/** A word over the game for a few seconds. */
export const messageScreen = text => /* html */`
  <div class="central-screen">
    <h3>${text}</h3>
  </div>
`

/** The score in a corner of the game, `placement`, with a second count under it in `smallClass`. */
export const scoreBoard = ({ score }, { text = 'Score', points = 0, subtext, subpoints, smallClass = '', placement = 'top-left' } = {}) => /* html */`
  <div class="${placement} ${score}">
    <div>
      ${text}: ${points}
      ${subtext ? `<br><small class="${smallClass}">${subtext}: ${subpoints}</small>` : ''}
    </div>
  </div>
`

/** The button a touch screen has for Esc: a gear, as it opens the window with the settings (owner). */
export const pauseButton = () => Object.assign(document.createElement('button'), {
  className: 'pause-button', title: 'Pause', ariaLabel: 'Pause', innerHTML: icons.settings,
})

const draw = (element, ui, html) => {
  element.innerHTML = html
  drawnBy.set(element, ui)
}

const erase = (element, ui) => {
  if (drawnBy.get(element) !== ui) return
  element.innerHTML = ''
  drawnBy.set(element, null)
}

export default class UI {
  constructor(scene, {
    goal = '',
    showControls = !isHandheld,
    // a touch screen has no Esc, so it gets a button that does the same
    showPauseButton = isTouchScreen,
    startButtonText = 'Start mission',
    reportText,
    controlKeys,
    controlModeChoice,
    customStartScreen,
    uiStyle,
    onStart,
    onContinue,
  } = {}) {
    setUiStyle(uiStyle)
    this.scene = scene
    this.turnSound = new Sound('fire-swoosh.mp3', { volume: .2, profile: 'ui' })
    this.victorySound = new Sound('fairy-arcade-sparkle.mp3', { volume: .5, profile: 'ui', afterFinish: true })
    this.sounds = [this.turnSound, this.victorySound]
    this.goal = goal
    this.startButtonText = startButtonText
    this.reportText = reportText
    this.controlModeChoice = controlModeChoice
    this.customStartScreen = customStartScreen
    this.cachedSceneUI = this.outro = ''
    this.screen = null // 'start', 'pause', 'end' or null
    this.messageElement = document.createElement('div')
    this.messageElement.className = 'message'
    modalElement.after(this.messageElement)
    if (showPauseButton && onContinue) {
      this.pauseButton = pauseButton()
      this.pauseButton.addEventListener('click', () => this.scene.pause())
      // not over the loading picture: it comes once the game has loaded
      this.pauseButton.hidden = true
      this.messageElement.after(this.pauseButton)
    }

    // Controls stay available while reading the briefing or pausing the game.
    if (showControls)
      this.controlsUI = new Controls({ controlKeys, canToggle: () => this.canToggleControls() })
    if (controlModeChoice) this.setControlMode(controlModeChoice.default)

    this.onStart = onStart
    this.onContinue = onContinue
    if (onStart || onContinue) modalElement.addEventListener('click', this.handleScreenClick)
    modalElement.addEventListener('input', this.handleScreenInput)
    modalElement.addEventListener('change', this.handleScreenChange)
    this.stopRestyling = onStyleChange(this.restyle)
    document.addEventListener('keydown', this.handleModalKey)
  }

  handleModalKey = e => {
    if (this.ended || !this.screen || drawnBy.get(modalElement) !== this || e.key !== 'Tab') return
    // A native dialog owns focus while it is in the browser's top layer.
    if (document.querySelector('dialog[open]')) return
    const controls = [...modalElement.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]')].filter(element => element.type !== 'hidden' && !element.closest('[hidden]'))
    e.preventDefault()
    const current = controls.indexOf(document.activeElement)
    const next = current < 0 ? (e.shiftKey ? controls.length - 1 : 0) : (current + (e.shiftKey ? -1 : 1) + controls.length) % controls.length
    ;(controls[next] || modalElement).focus({ preventScroll: true })
  }

  /**
   * While the phone is held upright, covers the whole game with the request to turn it sideways, so it cannot be
   * played, and a way back to the menu, as the menu button of the game's windows leads.
   */
  askForLandscape() {
    if (!this.turnPhone) {
      const { container, button } = currentStyleClasses()
      this.turnPhone = Object.assign(document.createElement('div'), { className: 'turn-phone' })
      const box = Object.assign(document.createElement('div'), { className: container })
      box.append(Object.assign(document.createElement('p'), { textContent: uiTexts.turnPhone }),
        Object.assign(document.createElement('button'), { className: button, id: 'menu',
          innerHTML: `<span class="icon">${icons.back}</span> ${uiTexts.back}` }))
      this.turnPhone.append(box)
    }
    this.messageElement.after(this.turnPhone)
  }

  canToggleControls() {
    return !document.querySelector('dialog[open]')
      && (!hasBlockingUi() || (drawnBy.get(modalElement) === this && ['start', 'pause'].includes(this.screen)))
  }

  handleScreenClick = e => {
    if (this.ended || drawnBy.get(modalElement) !== this) return
    if (e.target.closest('button')?.disabled) return
    const id = e.target.closest('button')?.id
    if (id === 'start') this.onStart?.()
    if (id === 'continue') this.onContinue?.()
    if (id === 'settings') this.showScreen('pause', this.settingsScreen())
    if (id === 'settings-back') this.showScreen('pause', this.escModal())
  }

  handleScreenInput = e => {
    if (this.ended || drawnBy.get(modalElement) !== this) return
    if (e.target.id === 'volume') setVolume(e.target.value / 100)
  }

  handleScreenChange = e => {
    if (this.ended || drawnBy.get(modalElement) !== this) return
    if (e.target.id === 'ui-style') chooseUiStyle(e.target.value)
    if (e.target.name === 'controlMode' && this.controlModeChoice) this.scene.setControlMode(e.target.value)
  }

  setControlMode(mode) {
    // with the mouse the screen has no ring to share the corner with
    this.controlsUI?.div.classList.toggle('beside-window', mode === 'screen')
  }

  /** Gives the open screen the classes of the new style; the HUD takes them as it is drawn again. */
  restyle = (before, after) => {
    if (this.ended || drawnBy.get(modalElement) !== this) return
    for (const role of ['container', 'button']) {
      const old = before[role].split(' ')
      for (const element of modalElement.querySelectorAll(`.${old.join('.')}`)) {
        element.classList.remove(...old)
        element.classList.add(...after[role].split(' '))
      }
    }
  }

  clear() {
    erase(elementUI, this)
    this.hideScreen()
  }

  clearGoal() {
    if (this.ended) return
    this.goal = ''
    this.hideScreen()
    if (this.report) this.report.stop()
  }

  showScreen(name, html) {
    if (this.ended) return
    this.screen = name
    draw(modalElement, this, html)
    if (this.scene.free)
      modalElement.querySelectorAll('[data-paid]').forEach(element => element.removeAttribute('data-paid'))
    modalElement.setAttribute('role', 'dialog')
    modalElement.setAttribute('aria-modal', 'true')
    modalElement.setAttribute('aria-label', modalElement.querySelector('h2, h3')?.textContent || this.startButtonText)
    modalElement.tabIndex = -1
    resetGameplayInput()
    this.markPaid()
    // Start and result windows take focus themselves. Tab can then reach the first enabled control.
    const first = name !== 'start' && !resultScreens.has(name)
      && modalElement.querySelector('button:not(:disabled), input:not(:disabled), select:not(:disabled)')
    ;(first || modalElement).focus({ preventScroll: true })
    this.messageElement.hidden = true
    if (this.pauseButton) this.pauseButton.hidden = true
  }

  /**
   * Marks the paid controls of the open screen, and says why they cannot be pressed once no token
   * is left, as a greyed button says nothing by itself (owner); called again when the pocket changes.
   */
  markPaid() {
    if (this.ended || drawnBy.get(modalElement) !== this) return
    const left = modalElement.querySelector('[data-paid]') ? admission.remaining() : null
    markPaid(modalElement, left)
    if (this.startHeld) for (const { control, sign } of this.startControls()) {
      control.disabled = true
      sign.setAttribute('data-preparing', '')
    }
    modalElement.querySelector('.no-coins')?.remove()
    if (left !== 0) return
    const notice = Object.assign(document.createElement('p'), { className: 'no-coins', textContent: uiTexts.noCoins })
    notice.setAttribute('role', 'alert')
    modalElement.firstElementChild?.append(notice)
  }

  /**
   * What starts the game on the open screen, its Start button or its choices by picture or button, each `control` with
   * the element its loading sign is shown on.
   */
  startControls() {
    return [...modalElement.querySelectorAll('#start, [data-paid]')].map(element => ({
      control: element.matches('button, input') ? element : element.querySelector('button, input'),
      sign: element.querySelector('.icon') ?? element,
    }))
  }

  /**
   * Holds what starts the game, the loading sign on it, while the game loads behind its start screen, so the player
   * sees that it is not ready yet (owner, for every game); he reads the report meanwhile.
   */
  holdStart(loading) {
    this.startHeld = true
    this.markPaid()
    loading.finally(() => {
      this.startHeld = false
      if (this.ended || drawnBy.get(modalElement) !== this) return
      for (const { control, sign } of this.startControls()) {
        control.disabled = false
        sign.removeAttribute('data-preparing')
      }
      this.markPaid()
    }).catch(() => {})
  }

  /**
   * Shows on the start screen that the game chosen by `choice`, or by its Start button, gets ready: the loading sign over
   * the chosen picture, in place of the chosen button's text, or in place of the Start button's icon. Resolves once that
   * is on the screen, since preparing a game holds the page up (owner).
   */
  showPreparing(choice) {
    const screen = this.screen === 'start' && drawnBy.get(modalElement) === this && modalElement.querySelector('#start-screen')
    if (!screen) return
    screen.setAttribute('aria-busy', 'true')
    const chosen = choice && [...screen.querySelectorAll('[id]')].find(element => element.id === choice)
    const sign = chosen?.closest('[data-paid], label, button') ?? screen.querySelector('#start .icon')
    sign?.setAttribute('data-preparing', '')
    return new Promise(painted => {
      requestAnimationFrame(() => requestAnimationFrame(painted))
    })
  }

  hidePreparing() {
    if (drawnBy.get(modalElement) !== this) return
    modalElement.querySelector('#start-screen')?.removeAttribute('aria-busy')
    modalElement.querySelector('[data-preparing]')?.removeAttribute('data-preparing')
  }

  /** A word in the open start screen, such as why the game could not start. */
  showStartNotice(text) {
    if (this.ended || this.screen !== 'start' || drawnBy.get(modalElement) !== this) return
    const notice = modalElement.querySelector('.start-notice') ?? modalElement.firstElementChild?.appendChild(document.createElement('p'))
    if (!notice) return
    notice.className = 'start-notice'
    notice.setAttribute('role', 'alert')
    notice.textContent = text
  }

  hideScreen() {
    this.screen = null
    if (drawnBy.get(modalElement) === this) {
      // a closed window that kept the focus would keep game keys away from the game
      if (document.activeElement === modalElement) modalElement.blur()
      modalElement.removeAttribute('role')
      modalElement.removeAttribute('aria-modal')
      modalElement.removeAttribute('aria-label')
      modalElement.removeAttribute('tabindex')
    }
    erase(modalElement, this)
    this.messageElement.hidden = false
    if (this.pauseButton) this.pauseButton.hidden = !this.isLoaded
  }

  /** The game has loaded: the pause button of a touch screen shows, unless a screen covers it. */
  loaded() {
    this.isLoaded = true
    if (this.pauseButton) this.pauseButton.hidden = Boolean(this.screen)
  }

  startScreen() {
    const classes = currentStyleClasses()
    if (this.customStartScreen) return this.customStartScreen(classes)
    return startScreen(classes, { goal: this.goal, startText: this.startButtonText,
      controlModeChoice: this.controlModeChoice })
  }

  escModal() {
    return pauseScreen(currentStyleClasses())
  }

  settingsScreen() {
    return settingsScreen(currentStyleClasses())
  }

  endScreen() {
    return endScreen(currentStyleClasses(), { outcome: this.outro })
  }

  renderStartScreen() {
    if (this.ended) return
    this.report?.stop()
    this.showScreen('start', this.startScreen())
    if (this.reportText) {
      this.report = new Report({ text: this.reportText, container: modalElement.querySelector('#start-screen') })
      this.audioChildren = [this.report]
      this.scene.sceneAudio.attach(this.report)
    }
  }

  showPauseScreen() {
    this.showScreen('pause', this.escModal())
  }

  showDefeatScreen(text) {
    if (this.ended) return
    this.outro = defeatOutcome(text)
    this.showScreen('end', this.endScreen())
  }

  showVictoryScreen(text, title = 'Pobeda!') {
    if (this.ended) return
    this.victorySound.play()
    this.outro = victoryOutcome(text, title)
    this.showScreen('end', this.endScreen())
  }

  scoreUI(text, points, subtext, subpoints, smallClass, placement) {
    return scoreBoard(currentStyleClasses(), { text, points, subtext, subpoints, smallClass, placement })
  }

  showMessage(txt, seconds = 3) {
    if (this.ended || this.screen) return // a message would cover the start, pause or end screen

    this.message = txt
    this.messageElement.innerHTML = messageScreen(txt)
    // Measured in game time, so a pause keeps the message up.
    const { session } = this.scene
    if (this.messageTimer != null) session.presentationClock.cancel(this.messageTimer)
    this.messageTimer = session.presentation.after(seconds, () => {
      this.messageTimer = null
      if (this.ended) return
      this.message = ''
      this.messageElement.innerHTML = ''
    })
  }

  showTouchShootHint(text) {
    if (this.ended || this.screen) return
    this.showMessage(text)
    this.messageElement.firstElementChild?.classList.add('shoot-hint')
  }

  end() {
    if (this.ended) return
    this.ended = true
    modalElement.removeEventListener('click', this.handleScreenClick)
    modalElement.removeEventListener('input', this.handleScreenInput)
    modalElement.removeEventListener('change', this.handleScreenChange)
    this.stopRestyling()
    document.removeEventListener('keydown', this.handleModalKey)
    this.clear()
    this.messageElement.remove()
    this.turnPhone?.remove()
    this.pauseButton?.remove()
    this.report?.stop()
    this.controlsUI?.end()
  }

  render(t) {
    if (this.ended) return
    const html = this.scene.sceneUI(t)
    if (this.cachedSceneUI === html) return

    this.cachedSceneUI = html
    draw(elementUI, this, html)
  }
}
