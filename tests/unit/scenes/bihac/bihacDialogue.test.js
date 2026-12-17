import { test } from 'node:test'
import assert from 'node:assert/strict'
import Dialogue from '/scenes/bihac/Dialogue.js'
import { gameplayInputAllowed } from '/core/io/inputContext.js'

test('a comrade keeps his words and input until Continue is pressed', t => {
  const dialogue = new Dialogue({ title: 'Comrade', confirm: 'Continue' })
  t.after(() => dialogue.end())
  dialogue.show('Ask at the committee.')
  assert.equal(dialogue.open, true)
  assert.equal(gameplayInputAllowed(document.body), false)
  dialogue.show('A second conversation must wait.')
  assert.equal(dialogue.words.textContent, 'Ask at the committee.')
  const cancel = new Event('cancel', { cancelable: true })
  dialogue.element.dispatchEvent(cancel)
  assert.equal(cancel.defaultPrevented, true)
  assert.equal(dialogue.open, true)
  dialogue.button.click()
  assert.equal(dialogue.open, false)
  dialogue.show('Now take these leaflets to the teacher.')
  assert.equal(dialogue.words.textContent, 'Now take these leaflets to the teacher.')
  assert.equal(dialogue.open, true)
  dialogue.end()
  assert.equal(dialogue.element.isConnected, false)
  assert.equal(dialogue.open, false)
})
