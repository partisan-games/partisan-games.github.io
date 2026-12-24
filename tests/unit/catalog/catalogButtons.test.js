import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

/**
 * Every state and act button of the catalogue's panel, pressed as the panel presses it, with the controls the
 * catalogue gives the block running and their keys free: a state stays set, an act changes the block, and the button
 * shows pressed while it lasts (owner).
 */

let isCombatBody, Stage2D, kinds, standardControls, attackControls, ownStates, pressButton, isPressed, Character, CharacterKeys

before(async() => {
  createPageElements()
  ;({ isCombatBody } = await import('/catalog/combatBody.js'))
  ;({ default: Stage2D } = await import('/catalog/Stage2D.js'))
  ;({ default: kinds } = await import('/catalog/stories/index.js'))
  ;({ default: standardControls } = await import('/catalog/standardControls.js'))
  ;({ attackControls, ownStates } = await import('/catalog/attackControls.js'))
  ;({ default: pressButton, isPressed } = await import('/catalog/pressButton.js'))
  ;({ default: Character } = await import('/core/gameplay/bodies/characters/Character.js'))
  ;({ default: CharacterKeys } = await import('/core/gameplay/controllers/CharacterKeys.js'))
})

const stories = () => kinds.flatMap(kind => kind.stories)

/** The buttons the panel shows `block`, by what each sets: its states and acts, and a hit if it can be hit. */
function buttons(block) {
  const controls = attackControls(block)
  return [...new Set([...controls.states, ...controls.animations])].map(state => ({ state }))
    .concat(controls.acts.map(act => ({ act })), isCombatBody(block) ? [{ hit: '' }] : [])
}

const named = button => button.state ?? button.act ?? 'hit'

/** What an act can change: its state, its swing, its crouch, its aim, its height off the ground, its health. */
const snapshot = block => JSON.stringify([block.state, block.swing?.kind, block.crouched, block.aiming, block.vy, block.leap, block.health?.current])

/** A 2D story on a fresh stage, with the catalogue's controls, that lives its frames one by one, drawing nothing. */
function staged(t, story) {
  const stage = new Stage2D({ pxPerMeter: story.pxPerMeter })
  stage.clear = stage.draw = () => {}
  t.after(() => stage.end())
  const block = story.create(stage, story.way, story.looks?.[0]?.value)
  const barrel = stage.controllers.length ? null : standardControls(stage, block)
  stage.session.start()
  const live = frames => {
    for (let i = 0; i < frames; i++) stage.loop(1 / 30, 0)
  }
  return { block, barrel, live, view: stage.children.find(child => child.body === block) }
}

test('every state button of a 2D block keeps it in that state, and every act button changes it', t => {
  const failed = []
  for (const story of stories().filter(story => !story.stage)) {
    const { block } = staged(t, story)
    for (const button of buttons(block)) {
      const { block: pressed, barrel, live, view } = staged(t, story)
      // one rises only from his knees, as the catalogue's kneel button puts him
      if (button.state === 'standUp') pressButton(pressed, { state: 'kneel' }, barrel)
      live(30)
      const before = snapshot(pressed)
      pressButton(pressed, button, barrel)
      live(2)
      // a plane shot down falls before it lies dead
      const kept = pressed.state === button.state || ownStates.includes(pressed.state)
      if (button.state ? !kept : snapshot(pressed) === before)
        failed.push(`${story.id}: ${named(button)}${button.state ? ` → ${pressed.state}` : ''}`)
      // a hit lasts only where it is drawn
      else if (!ownStates.includes(pressed.state) && !isPressed(pressed, button, view) && !(named(button) === 'hit' && !view?.has?.('hit')))
        failed.push(`${story.id}: ${named(button)} not shown pressed`)
    }
  }
  assert.deepEqual(failed, [])
})

test('every state button of a 3D character keeps it in that state under the catalogue keys, and every act changes it', () => {
  const failed = []
  for (const story of stories().filter(story => story.block?.description)) {
    const { animDict = {}, body: settings } = story.block.description
    const actions = Object.fromEntries(['attack', 'attack2', 'special', 'throw', 'jump', 'hit'].filter(name => animDict[name]).map(name => [name, .5]))
    const make = () => {
      const body = new Character({ actions, ...settings })
      const keys = new CharacterKeys(body, {})
      return { body, live: frames => {
        for (let i = 0; i < frames; i++) {
          keys.update(1 / 30)
          body.update(1 / 30)
        }
      } }
    }
    for (const button of buttons(make().body)) {
      const { body, live } = make()
      live(1)
      const before = snapshot(body)
      pressButton(body, button)
      live(2)
      if (button.state ? body.state !== button.state : snapshot(body) === before)
        failed.push(`${story.id}: ${named(button)}${button.state ? ` → ${body.state}` : ''}`)
      else if (!isPressed(body, button) && !(named(button) === 'hit' && !actions.hit))
        failed.push(`${story.id}: ${named(button)} not shown pressed`)
    }
  }
  assert.deepEqual(failed, [])
})
