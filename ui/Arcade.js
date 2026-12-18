import DailyCoins from './DailyCoins.js'
import DevelopmentCoins, { isLocalCoinHost } from './DevelopmentCoins.js'
import { iconImages } from '/core/io/icons.js'
import { assets } from '/config.js'
import { uiTexts } from './texts.js'

/** The drawn token of the paid buttons; only the one in the pocket turns, on the cabinets it stands (owner, 2026-11-27). */
const coin = `<img class="arcade-coin" src="${assets.images}${iconImages.coinStill}" alt="" width="32" height="32">`
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
// how long a cabinet says that no token is left before it invites a coin again
const refusalTime = 3000

/** The pocket of tokens: the coin, `note` over it, and the coins left, which `showBalance` fills. */
export function createWallet(note) {
  const wallet = document.createElement('aside')
  wallet.className = 'arcade-wallet'
  wallet.setAttribute('aria-label', 'Daily arcade coins')
  wallet.innerHTML = `${coin}<div><small>${note}</small><strong class="arcade-balance" aria-live="polite"></strong>` +
    '<span class="arcade-eyebrow">coins left</span></div>'
  return wallet
}

/** Shows `remaining` tokens in `wallet`, or `text` in their place; as on the paid buttons, its coin turns while one is left, unless motion is reduced. */
export function showBalance(wallet, remaining, text = String(remaining)) {
  wallet.querySelector('.arcade-balance').textContent = text
  const turning = remaining > 0 && !reducedMotion.matches
  const src = assets.images + (turning ? iconImages.coin : iconImages.coinStill)
  const pocketCoin = wallet.querySelector('.arcade-coin')
  if (pocketCoin.getAttribute('src') !== src) pocketCoin.src = src
}

/** The cabinets of the homepage and the pocket of daily tokens; routing, loading and paying stay in scenes/main. */
export default class Arcade {
  constructor() {
    this.isLocal = isLocalCoinHost(location.hostname)
    // TEMPORARY (owner): production also plays from the development pocket while the owner tests there
    this.coins = this.isLocal || true ? new DevelopmentCoins() : new DailyCoins()
    this.cards = [...document.querySelectorAll('.arcade-cabinet[data-path]')]
    this.games = new Map(this.cards.map(card => [card.dataset.path, card.querySelector('h3').textContent]))

    this.wallet = this.createWallet()
    // the slots that now say no token is left: their timer, and the words and name to bring back
    this.refusals = new Map()

    window.addEventListener('storage', this.handleStorage)
    window.addEventListener('focus', this.refresh)
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
    this.refresh()
    this.scheduleReset()
  }

  createWallet() {
    const wallet = createWallet(this.isLocal ? 'LOCAL DEVELOPMENT' : `${this.coins.allowance} coins every day`)
    document.body.appendChild(wallet)
    return wallet
  }

  /** The token of the cabinet at `path` and the way to its slot's mouth, or nothing while it is not on screen. */
  coinPath(path) {
    const card = this.cards.find(item => item.dataset.path === path)
    const token = card?.querySelector('.arcade-slot .arcade-coin')
    if (!token?.isConnected || !token.getClientRects().length) return null
    const from = token.getBoundingClientRect(), to = card.querySelector('.arcade-slot-mouth').getBoundingClientRect()
    return { token, x: to.left + to.width / 2 - from.left - from.width / 2, y: to.top + to.height / 2 - from.top - from.height / 2 }
  }

  /** A brief hold after the coin lands covers the last part of loading. */
  async insertCoin(path, gamePrepared) {
    if (reducedMotion.matches) return
    const flight = this.coinPath(path)
    if (!flight) return
    const { token, x, y } = flight
    const animation = token.animate([
      { transform: 'translateY(0) rotateY(0)', opacity: 1 },
      { transform: `translate(${x * .7}px, ${y - 6}px) rotateY(65deg)`, opacity: 1, offset: .7 },
      { transform: `translate(${x}px, ${y}px) rotateY(90deg) scale(.8)`, opacity: 0 },
    ], { duration: 550, easing: 'ease-in', fill: 'forwards' })
    let hold
    try {
      await animation.finished
      await Promise.race([gamePrepared, new Promise(resolve => {
        hold = setTimeout(resolve, 150)
      })])
    } finally {
      clearTimeout(hold)
      animation.cancel()
    }
  }

  /**
   * Keeps a paid game closed once the day's tokens are spent: the token bounces back from the slot, which says why
   * instead of inviting a coin, and another click only keeps it saying so. Returns whether the game stays closed;
   * a free cabinet, with no token, and an unknown pocket let it open, as the game's own window then decides.
   */
  refuse(path) {
    const slot = this.cards.find(item => item.dataset.path === path)?.querySelector('.arcade-slot')
    if (!slot?.querySelector('.arcade-coin')) return false
    let remaining
    try {
      ({ remaining } = this.coins.read())
    } catch {
      return false
    }
    if (remaining !== 0) return false

    const label = slot.querySelector('.arcade-slot-label')
    const refusal = this.refusals.get(slot) ?? { html: label.innerHTML, name: slot.getAttribute('aria-label') }
    clearTimeout(refusal.timer)
    refusal.timer = setTimeout(() => this.restoreSlot(slot), refusalTime)
    this.refusals.set(slot, refusal)
    label.textContent = uiTexts.noCoins
    slot.setAttribute('aria-label', uiTexts.noCoins)
    slot.classList.add('arcade-refused')
    this.bounceCoin(path)
    return true
  }

  restoreSlot(slot) {
    const refusal = this.refusals.get(slot)
    clearTimeout(refusal.timer)
    slot.querySelector('.arcade-slot-label').innerHTML = refusal.html
    slot.setAttribute('aria-label', refusal.name)
    slot.classList.remove('arcade-refused')
    this.refusals.delete(slot)
  }

  bounceCoin(path) {
    if (reducedMotion.matches) return
    const flight = this.coinPath(path)
    if (!flight) return
    const { token, x, y } = flight
    // a bounce under way plays out; cutting it short would only make the token jump
    if (token.getAnimations().length) return
    token.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${x * .4}px, ${y * .4 - 6}px) rotateY(40deg)`, offset: .4 },
      { transform: 'translate(-4px, 0)', offset: .75 },
      { transform: 'translate(0, 0)' },
    ], { duration: 380, easing: 'ease-out' })
  }

  handleStorage = event => {
    if (event.key === this.coins.storageKey || event.key === null) this.refresh()
  }

  handleVisibilityChange = () => {
    if (!document.hidden) this.refresh()
  }

  /** The cabinet lives as long as the page; a test that builds one removes it, or its midnight timer keeps Node running for hours. */
  dispose() {
    clearTimeout(this.resetTimer)
    this.refusals.forEach((refusal, slot) => this.restoreSlot(slot))
    window.removeEventListener('storage', this.handleStorage)
    window.removeEventListener('focus', this.refresh)
    document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    this.wallet.remove()
  }

  scheduleReset() {
    const midnight = new Date()
    midnight.setHours(24, 0, 0, 50)
    this.resetTimer = setTimeout(() => {
      this.refresh()
      this.scheduleReset()
    }, midnight - Date.now())
  }

  refresh = () => {
    try {
      const { remaining } = this.coins.read()
      showBalance(this.wallet, remaining)
      document.body.classList.toggle('arcade-empty', remaining === 0)
      this.storageAvailable = true
    } catch {
      showBalance(this.wallet, 0, 'UNAVAILABLE')
      this.storageAvailable = false
    }
    document.body.classList.toggle('arcade-home', !location.hash)
    this.onChange?.()
  }
}
