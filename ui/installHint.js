import { isTouchScreen } from '/config.js'
import { readSetting, saveSetting } from './settings.js'
import siteStorage from './siteStorage.js'
import { uiTexts } from './texts.js'

const dismissedKey = 'installHintDismissed'

/** Whether the page was opened from the home screen, where the manifest already gives it the whole screen. */
const openedFromHomeScreen = () =>
  matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true

// iPadOS calls itself a Mac and is told apart by its touch screen
const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

// Safari's own buttons, as the player sees them
const safariButtons = {
  share: /* html */`<svg class="safari-button" viewBox="0 0 24 24" aria-label="Share" role="img" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 10H6v11h12V10h-2M12 15V3M8 7l4-4 4 4"/></svg>`,
  more: /* html */`<svg class="safari-button" viewBox="0 0 24 24" aria-label="More" role="img" fill="currentColor">
    <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
}

const withButtons = step => step.replace(/\{(share|more)\}/g, (_, name) => safariButtons[name])

const appleHint = texts => /* html */`
  <span>${texts.appleTitle}</span>
  <ol>${texts.appleSteps.map(step => `<li>${withButtons(step)}</li>`).join('')}</ol>
`

/**
 * On a touch screen, the home page tells how to play full screen: add the page to the home screen. Apple browsers have
 * no install window, so they get the steps; Chromium offers its window through `beforeinstallprompt`, and the hint
 * waits for it. Closing the hint is remembered.
 */
export function showInstallHint(place, {
  touch = isTouchScreen, apple = isApple(), installed = openedFromHomeScreen(), storage = siteStorage,
} = {}) {
  if (!touch || installed || readSetting(dismissedKey, storage)) return

  const texts = uiTexts.installHint
  const hint = document.createElement('div')
  hint.className = 'install-hint'
  hint.innerHTML = /* html */`
    ${apple ? appleHint(texts) : /* html */`
      <span>${texts.offer}</span>
      <button type="button" class="white-button install-add">${texts.add}</button>`}
    <button type="button" class="white-button install-close" aria-label="${texts.close}">✕</button>
  `
  hint.hidden = !apple
  place.after(hint)

  let closed = false
  // a hint the player turned down, here or in the browser's window, is not offered again
  const close = ({ remember }) => {
    closed = true
    if (remember) saveSetting(dismissedKey, true, storage)
    hint.remove()
  }
  hint.querySelector('.install-close').addEventListener('click', () => close({ remember: true }))
  if (apple) return

  let installPrompt
  // the page lives as long as the tab, so these listeners are added once and never removed
  addEventListener('beforeinstallprompt', event => {
    if (closed) return // the browser may then offer installing in its own way
    event.preventDefault()
    installPrompt = event
    hint.hidden = false
  })
  addEventListener('appinstalled', () => close({ remember: false }))
  hint.querySelector('.install-add').addEventListener('click', async() => {
    if (!installPrompt) return
    const offered = installPrompt
    installPrompt = null // the browser's window opens once per event
    offered.prompt()
    const { outcome } = await offered.userChoice
    close({ remember: outcome !== 'accepted' })
  })
}
