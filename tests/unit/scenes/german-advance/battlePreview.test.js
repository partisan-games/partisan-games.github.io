import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

test('the home page battle can be played again after a game and the way back to the menu', async() => {
  createPageElements()
  location.hash = ''
  document.body.insertAdjacentHTML('beforeend',
    '<div class="battle-preview"><img alt=""><canvas hidden></canvas><button type="button" hidden>Pause animation</button></div>')
  const preview = document.querySelector('.battle-preview')
  const button = preview.querySelector('button')
  const { default: showBattlePreview } = await import('/scenes/german-advance/Preview.js')
  showBattlePreview(preview)
  button.click()
  assert.equal(button.ariaLabel, 'Play animation', 'paused')
  for (const hash of ['#kraljevo', '']) {
    location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
  button.click()
  assert.equal(button.ariaLabel, 'Pause animation', 'it plays again')
  preview.remove()
})

test('the home page battle offers its pause only once it is drawn, as a small icon', async() => {
  createPageElements()
  location.hash = ''
  document.body.insertAdjacentHTML('beforeend',
    '<div class="battle-preview"><img alt=""><canvas hidden></canvas><button type="button" hidden></button></div>')
  const preview = document.querySelector('.battle-preview')
  const button = preview.querySelector('button')
  const { default: showBattlePreview } = await import('/scenes/german-advance/Preview.js')
  showBattlePreview(preview)
  assert.ok(button.hidden, 'nothing to pause while the battle loads')
  assert.equal(button.textContent.trim(), '', 'no words over the battle')
  assert.ok(button.querySelector('.icon-art'))
  preview.remove()
})

test('on a phone the home page battle waits for its button, which then shows that it loads', async() => {
  createPageElements()
  location.hash = ''
  document.body.insertAdjacentHTML('beforeend',
    '<div class="battle-preview"><img alt=""><canvas hidden></canvas><button type="button" hidden></button></div>')
  const preview = document.querySelector('.battle-preview')
  const button = preview.querySelector('button')
  const { default: showBattlePreview } = await import('/scenes/german-advance/Preview.js')
  showBattlePreview(preview, { handheld: true })
  assert.equal(button.hidden, false)
  assert.equal(button.ariaLabel, 'Play animation')
  button.click()
  assert.equal(button.hidden, false)
  assert.ok(button.hasAttribute('data-preparing'))
  preview.remove()
})
