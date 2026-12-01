import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

test('the home page battle can be played again after a game and the way back to the menu', async() => {
  createPageElements()
  location.hash = ''
  document.body.insertAdjacentHTML('beforeend',
    '<div class="battle-preview"><canvas hidden></canvas><button type="button" hidden>Pause animation</button></div>')
  const preview = document.querySelector('.battle-preview')
  const button = preview.querySelector('button')
  const { default: showBattlePreview } = await import('/scenes/german-advance/Preview.js')
  showBattlePreview(preview)
  button.click()
  assert.equal(button.textContent, 'Play animation', 'paused')
  for (const hash of ['#kraljevo', '']) {
    location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }
  button.click()
  assert.equal(button.textContent, 'Pause animation', 'it plays again')
  preview.remove()
})
