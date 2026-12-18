import SceneManager from './SceneManager.js'
import { arcade } from '/ui/homeArcade.js'
import { mainMenuButton } from '/ui/components.js'
import { showInstallHint } from '/ui/installHint.js'
import { currentStyleClasses } from '/ui/styles.js'
import { admission } from '/core/io/admission.js'
import audioEngine from '/core/io/audio/AudioEngine.js'

const manager = new SceneManager()
const elementUI = document.getElementById('ui')
const modalElement = document.getElementById('modal')
// the menu sits where a game draws its HUD; it is kept, to come back to without reloading the page
const homepage = elementUI.querySelector('.homepage')
showInstallHint(homepage.querySelector('.uvod'))

let navigation = 0
let openingCabinet = false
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
admission.remaining = () => arcade.storageAvailable ? arcade.coins.read().remaining : null
// the paid buttons of the open game follow the pocket
arcade.onChange = () => manager.scene?.ui.markPaid()

/** Back to the menu: the game ends, its HUD and windows go, and the cabinets and the pocket show again. */
const showMenu = () => {
  manager.leave()
  if (document.pointerLockElement) document.exitPointerLock()
  delete document.body.dataset.loadedGame
  modalElement.innerHTML = ''
  elementUI.replaceChildren(homepage)
  // a game opened by its link hid the menu from the start
  document.documentElement.classList.remove('game-link')
  arcade.refresh()
  scrollTo(0, 0)
  preparePreview()
}

/** Opens the game in the address. */
const route = async() => {
  const currentNavigation = ++navigation
  // a game's address is the name of its folder
  const path = location.hash.slice(1)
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
  try {
    await manager.start(path)
    if (currentNavigation === navigation) document.body.dataset.loadedGame = path
  } catch (error) {
    showLoadError(error)
  }
}

if (location.hash) route()
else preparePreview()

document.addEventListener('click', async e => {
  const button = e.target.closest('button')
  if (button?.hasAttribute('data-preview')) return
  const card = e.target.closest('.arcade-cabinet[data-path]')

  // Finish the cabinet animation before routing; the game asks for a token at Start and, with none left, does not open.
  if (card) {
    if (openingCabinet || location.hash || arcade.refuse(card.dataset.path)) return
    // The first report is shown after the cabinet animation and scene loading.
    if (e.isTrusted) audioEngine.unlock().then(() => manager.scene?.syncSounds()).catch(() => {})
    openingCabinet = true
    const currentNavigation = navigation
    try {
      await arcade.insertCoin(card.dataset.path)
      if (currentNavigation === navigation && !location.hash) location.hash = card.dataset.path
    } finally {
      openingCabinet = false
    }
    return
  }

  if (button?.id === 'menu')
    location.hash = ''

  // a new scene of the same game, without reloading the page
  if (button?.id === 'play-again' && !button.disabled)
    route()
})

addEventListener('hashchange', route)
