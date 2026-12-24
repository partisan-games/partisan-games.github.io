import SceneManager from './SceneManager.js'
import { arcade } from '/ui/homeArcade.js'
import { mainMenuButton } from '/ui/components.js'
import { showInstallHint } from '/ui/installHint.js'
import { currentStyleClasses } from '/ui/styles.js'
import { admission } from '/core/io/admission.js'
import audioEngine from '/core/io/audio/AudioEngine.js'
// measures the screen a game stands in from the first moment, before its loading sign shows
import '/core/io/display.js'

const manager = new SceneManager()
const elementUI = document.getElementById('ui')
const modalElement = document.getElementById('modal')
// the menu sits where a game draws its HUD; it is kept, to come back to without reloading the page
const homepage = elementUI.querySelector('.homepage')
showInstallHint(homepage.querySelector('.uvod'))

let navigation = 0
let openingCabinet = false
let cabinetLoad
let previewLoading

function preparePreview() {
  const preview = homepage.querySelector('.battle-preview')
  if (!preview) return
  previewLoading ??= import('./german-advance/Preview.js').then(({ default: showBattlePreview }) => {
    showBattlePreview(preview)
  }).catch(error => {
    previewLoading = null
    console.warn('The battle preview could not be loaded', error)
  })
}

const showError = title => {
  const { container, button } = currentStyleClasses()
  modalElement.innerHTML = /* html */`
    <div class="central-screen flex-column ${container}">
      <h3 class="red">${title}</h3>
      ${mainMenuButton(button)}
    </div>
  `
}

const showLoadError = error => {
  console.error(error)
  showError('The game could not be loaded')
}

// a sound the browser refuses to play (autoplay policy) or interrupts does not break the game
const harmlessRejections = ['NotAllowedError', 'AbortError']

// the browser has already logged the error itself
const handleRuntimeError = event => {
  if (!location.hash) return // the menu has no game to stop
  if (harmlessRejections.includes(event.reason?.name)) return

  manager.endScene()
  showError('The game has stopped because of an error')
}

addEventListener('error', handleRuntimeError)
addEventListener('unhandledrejection', handleRuntimeError)

/** ROUTER */

// a paid game spends a token from the pocket of this page at its start
admission.charge = () => arcade.coins.spend().finally(arcade.refresh)
admission.refund = receipt => arcade.coins.refund(receipt).finally(arcade.refresh)
admission.remaining = () => arcade.coins.read().remaining
// the paid buttons of the open game follow the pocket
arcade.onChange = () => manager.scene?.ui.markPaid()

/** Back to the menu: the game ends, its HUD and windows go, and the cabinets and the pocket show again. */
const showMenu = () => {
  manager.leave()
  if (document.pointerLockElement) document.exitPointerLock()
  delete document.body.dataset.loadedGame
  modalElement.innerHTML = ''
  elementUI.replaceChildren(homepage)
  // the page is the menu's again, which it scrolls; a game opened by its link hid the menu from the start
  document.documentElement.classList.remove('game-link')
  arcade.refresh()
  scrollTo(0, 0)
  preparePreview()
}

/** Opens the game in the address. */
const route = async({ replay = false } = {}) => {
  const currentNavigation = ++navigation
  // a game's address is the name of its folder
  const path = location.hash.slice(1)
  const pending = cabinetLoad
  const reuse = pending?.path === path
  if (pending) {
    cabinetLoad = null
    if (!reuse && path) manager.leave()
    document.body.classList.remove('arcade-opening')
    pending.present()
  }
  if (!path) return showMenu()

  delete document.body.dataset.loadedGame
  arcade.refresh()
  manager.scene?.pause()
  if (document.pointerLockElement) document.exitPointerLock()
  if (!arcade.games.has(path)) {
    showError('The game could not be loaded')
    return
  }

  elementUI.innerHTML = modalElement.innerHTML = ''
  // the page is the game's from now on: it stands in what the screen shows
  document.documentElement.classList.add('game-link')
  try {
    await (reuse ? pending.loading : replay ? manager.start(path, true, { replay }) : manager.start(path))
    if (currentNavigation === navigation) document.body.dataset.loadedGame = path
  } catch (error) {
    if (currentNavigation === navigation) showLoadError(error)
  }
}

if (location.hash) route()
else preparePreview()

document.addEventListener('click', async e => {
  const button = e.target.closest('button')
  if (button?.hasAttribute('data-preview')) return
  const card = e.target.closest('.arcade-cabinet[data-path]')

  // The animation covers loading; the game still asks for a token at Start.
  if (card) {
    if (openingCabinet || location.hash || arcade.refuse(card.dataset.path)) return
    if (e.isTrusted) audioEngine.unlock().then(() => manager.scene?.syncSounds()).catch(() => {})
    openingCabinet = true
    const currentNavigation = navigation
    const { path } = card.dataset
    let present
    const presentAfter = new Promise(resolve => {
      present = resolve
    })
    let prepared
    const gamePrepared = new Promise(resolve => {
      prepared = resolve
    })
    document.body.classList.add('arcade-opening')
    try {
      const animation = arcade.insertCoin(path, gamePrepared)
      const loading = manager.start(path, true, { presentAfter, onPrepared: prepared })
      // The router reports a failed load once the animation has finished.
      loading.catch(prepared)
      cabinetLoad = { path, loading, present }
      await animation.catch(error => console.warn('The coin animation could not be played', error))
      if (currentNavigation === navigation && !location.hash) location.hash = path
    } finally {
      openingCabinet = false
    }
    return
  }

  if (button?.id === 'menu')
    location.hash = ''

  // a new scene of the same game, without reloading the page
  if (button?.id === 'play-again' && !button.disabled) {
    button.disabled = true
    route({ replay: true })
  }
})

addEventListener('hashchange', () => route())
