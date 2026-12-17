import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

// a phone, before any module reads whether the screen is touched, so the modules are imported in the test
Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true })

test('on a touch screen a short tap fires at the gun without movement controls', async t => {
  const { default: OstreljScene } = await import('/scenes/ostrelj/Main.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const pulls = []
  const scene = Object.assign(Object.create(OstreljScene.prototype), {
    player: new Character({ x: 0, z: 0 }),
    post: {
      firearm: {
        reach: 1000,
        damage: 50,
        pull: pulled => {
          pulls.push(pulled)
          return false
        },
      },
    },
    world: { controllers: [] }, scene: new THREE.Scene(), boarders: [], aboard: {}, armRiders() {},
    session: { scope: { add: end => t.after(end) } },
  })
  scene.startFight()
  t.after(() => {
    scene.trigger.end()
    scene.touchLook.end()
  })
  assert.equal(scene.controlInput.tapToAttack, true)
  assert.ok(!document.querySelector('.game-btn'), 'tap-to-fire needs no button')
  assert.ok(!document.querySelector('.joystick'), 'no arrows')
  const canvas = document.createElement('canvas')
  document.body.append(canvas)
  const touch = type => canvas.dispatchEvent(new PointerEvent(type, {
    bubbles: true, pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0,
  }))
  touch('pointerdown')
  touch('pointerup')
  scene.trigger.update(1 / 30)
  assert.deepEqual(pulls, [true], 'a short touch reaches the gun trigger')
  canvas.remove()
})
