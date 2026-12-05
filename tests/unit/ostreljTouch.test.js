import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

// a phone, before any module reads whether the screen is touched, so the modules are imported in the test
Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true })

test('on a touch screen the fight at the gun shows the fire button and no arrows, as the gunner does not walk', async t => {
  const { default: OstreljScene } = await import('/scenes/ostrelj/Main.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const scene = Object.assign(Object.create(OstreljScene.prototype), {
    player: new Character({ x: 0, z: 0 }), firearm: { reach: 1000, damage: 50, pull: () => false },
    world: { controllers: [] }, scene: new THREE.Scene(), boarders: [], aboard: {}, armRiders() {},
    session: { scope: { add: end => t.after(end) } },
  })
  scene.startFight()
  t.after(() => scene.trigger.end())
  assert.ok(document.querySelector('.game-btn'), 'the fire button')
  assert.ok(!document.querySelector('.joystick'), 'no arrows')
})
