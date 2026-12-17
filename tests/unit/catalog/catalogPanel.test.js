import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let panelHtml

before(async() => {
  createPageElements()
  ;({ default: panelHtml } = await import('/catalog/panel.js'))
})

const view = {
  way: -1, speed: .5, untextured: false, otherLook: false, infoOpen: true, openFolds: new Set(), figure: null,
  chosenOf: option => option.choices[0], tuningOf: () => ({}), chosenPart: (story, parts) => parts[0],
}
const stage = { artFile: () => '/assets/images/tank.png' }

/** The panel of `story` and `block`, holding `weapon`, drawn into a page, to be read as the viewer sees it. */
function drawn(story, block, weapon) {
  const panel = document.createElement('aside')
  panel.innerHTML = panelHtml({ story, block, stage, weapon }, view)
  return panel
}

const pressed = (panel, selector) => panel.querySelector(selector).getAttribute('aria-pressed')

test('the panel offers a block its states and acts, its shots and Reset, a hit only to one that can be hit', () => {
  const block = { states: ['idle', 'move', 'dead'], acts: ['jump'], shots: { up: {}, down: {} },
    health: { current: 5, maximum: 10 }, takeHit() {} }
  const panel = drawn({ name: 'Tenk' }, block)
  assert.deepEqual([...panel.querySelectorAll('[data-state]')].map(button => button.dataset.state).sort(), ['dead', 'idle', 'move'])
  assert.deepEqual([...panel.querySelectorAll('[data-act]')].map(button => button.dataset.act), ['jump'])
  assert.deepEqual([...panel.querySelectorAll('[data-shot]')].map(button => button.dataset.shot), ['up', 'down'])
  assert.ok(panel.querySelector('[data-again]'))
  assert.ok(panel.querySelector('[data-hit]'))
  assert.equal(panel.querySelector('[data-health]').getAttribute('value'), '5')
  assert.equal(drawn({ name: 'Kuća' }, { states: ['idle'] }).querySelector('[data-hit]'), null)
})

test('the panel shows the side faced and the speed chosen pressed, sides only for a story that can turn', () => {
  const panel = drawn({ name: 'Vojnik', way: 1 }, { states: ['idle'] })
  assert.equal(pressed(panel, '[data-way="-1"]'), 'true')
  assert.equal(pressed(panel, '[data-way="1"]'), 'false')
  assert.equal(pressed(panel, '[data-speed="0.5"]'), 'true')
  assert.equal(pressed(panel, '[data-speed="1"]'), 'false')
  assert.equal(drawn({ name: 'Kuća' }, { states: ['idle'] }).querySelector('[data-way]'), null)
})

test('the panel lists the weapons bare hands first, the one held chosen, and names the art file', () => {
  const weapons = [{ name: 'Puška', value: 'rifle' }, { name: 'Goloruk', value: 'unarmed' }]
  const panel = drawn({ name: 'Vojnik', weapons }, { states: ['idle'] }, weapons[0])
  assert.deepEqual([...panel.querySelectorAll('[data-weapon] option')].map(option => option.textContent), ['Goloruk', 'Puška'])
  assert.equal(panel.querySelector('[data-weapon]').selectedOptions[0].textContent, 'Puška')
  assert.equal(panel.querySelector('.catalog-file').dataset.path, 'assets/images/tank.png')
})
