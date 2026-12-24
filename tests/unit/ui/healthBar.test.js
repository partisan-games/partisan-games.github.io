import { test } from 'node:test'
import assert from 'node:assert/strict'
import { healthBar, playerStatus, powerBar } from '/ui/components.js'

test('every game draws health as one bar: the share left as a percentage, in the corner it is given', () => {
  const holder = document.createElement('div')
  holder.innerHTML = healthBar(.25, 'top-right')
  const [bar] = holder.children
  assert.equal(holder.children.length, 1)
  assert.equal(bar.tagName, 'PROGRESS')
  assert.equal(bar.value, 25)
  assert.equal(bar.max, 100)
  assert.deepEqual([...bar.classList], ['progress', 'top-right'])
})

test('the charge of a shot shows as its own bar, the share charged as a percentage', () => {
  const holder = document.createElement('div')
  holder.innerHTML = powerBar(.4)
  const [bar] = holder.children
  assert.equal(bar.value, 40)
  assert.ok(bar.classList.contains('potisak'))
})

test('the health of a player and what goes under it stand together top right', () => {
  const holder = document.createElement('div')
  holder.innerHTML = playerStatus(.5, powerBar(.4))
  const [status] = holder.children
  assert.ok(status.classList.contains('top-right'))
  assert.deepEqual([...status.children].map(bar => bar.value), [50, 40])
  assert.equal(status.querySelector('.top-right'), null, 'the bar itself is not placed apart')
})
