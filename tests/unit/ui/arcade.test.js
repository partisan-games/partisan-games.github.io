import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

createPageElements()
const { default: Arcade } = await import('/ui/Arcade.js')

test('a disposed cabinet stops its midnight timer and leaves the page', t => {
  const clearTimeout = t.mock.method(globalThis, 'clearTimeout')
  const arcade = new Arcade()
  const refresh = t.mock.method(arcade.wallet, 'querySelector')

  arcade.dispose()
  window.dispatchEvent(new Event('focus'))
  document.dispatchEvent(new Event('visibilitychange'))

  assert.ok(clearTimeout.mock.calls.some(call => call.arguments[0] === arcade.resetTimer), 'the midnight timer would keep Node running for hours')
  assert.equal(refresh.mock.callCount(), 0, 'no listener refreshes a disposed cabinet')
  assert.ok(!arcade.wallet.isConnected)
})

test('the published site gives ten tokens a day, not the pocket of the local server', t => {
  const arcade = new Arcade()
  t.after(() => arcade.dispose())
  assert.equal(arcade.wallet.querySelector('.arcade-balance').textContent, '10')
})

test('only the token in the pocket turns, while one is left; those on the cabinets stand still', async t => {
  const { iconImages } = await import('/core/io/icons.js')
  document.body.insertAdjacentHTML('beforeend', `<img class="arcade-coin cabinet-coin" src="/assets/images/${iconImages.coinStill}" alt="">`)
  const arcade = new Arcade()
  t.after(() => arcade.dispose())
  const pocket = () => arcade.wallet.querySelector('.arcade-coin').getAttribute('src')
  const cabinet = () => document.querySelector('.cabinet-coin').getAttribute('src')
  t.mock.method(arcade.coins, 'read', () => ({ remaining: 3 }))
  arcade.refresh()
  assert.ok(pocket().endsWith(iconImages.coin))
  assert.ok(cabinet().endsWith(iconImages.coinStill))
  arcade.coins.read.mock.mockImplementation(() => ({ remaining: 0 }))
  arcade.refresh()
  assert.ok(pocket().endsWith(iconImages.coinStill))
})

test('with no token left a paid cabinet stays closed and says why, a free one opens', async t => {
  const { uiTexts } = await import('/ui/texts.js')
  document.body.insertAdjacentHTML('beforeend', `
    <div data-path="paid-game" class="arcade-cabinet"><h3>Paid</h3><button class="arcade-slot" aria-label="Play Paid"><img class="arcade-coin" alt=""><span class="arcade-slot-label">INSERT COIN</span><span class="arcade-slot-mouth"></span></button></div>
    <div data-path="free-game" class="arcade-cabinet"><h3>Free</h3><button class="arcade-slot" aria-label="Try Free"><span class="arcade-slot-label">TRY</span></button></div>`)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const arcade = new Arcade()
  t.after(() => arcade.dispose())
  const slot = document.querySelector('[data-path="paid-game"] .arcade-slot')
  t.mock.method(arcade.coins, 'read', () => ({ remaining: 1 }))
  assert.equal(arcade.refuse('paid-game'), false)

  arcade.coins.read.mock.mockImplementation(() => ({ remaining: 0 }))
  assert.equal(arcade.refuse('free-game'), false)
  assert.equal(arcade.refuse('paid-game'), true)
  assert.equal(slot.textContent, uiTexts.noCoins)
  assert.equal(slot.getAttribute('aria-label'), uiTexts.noCoins)
  t.mock.timers.tick(2000)
  arcade.refuse('paid-game')
  t.mock.timers.tick(2000)
  assert.equal(slot.textContent, uiTexts.noCoins, 'another click keeps the words up, with no second copy')
  t.mock.timers.tick(1000)
  assert.equal(slot.textContent, 'INSERT COIN')
  assert.equal(slot.getAttribute('aria-label'), 'Play Paid')
})
