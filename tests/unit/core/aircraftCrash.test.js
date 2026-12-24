import { test } from 'node:test'
import assert from 'node:assert/strict'
import Fighter, { fighterKinds } from '/core/gameplay/bodies/aircraft/Fighter.js'
import DiveBomber from '/core/gameplay/bodies/aircraft/DiveBomber.js'
import LevelBomber from '/core/gameplay/bodies/aircraft/LevelBomber.js'
import Scout from '/core/gameplay/bodies/aircraft/Scout.js'
import Potez from '/core/gameplay/bodies/aircraft/Potez.js'

for (const [name, Aircraft, options] of [
  ['Bf 109', Fighter, {}], ['Fiat CR.42', Fighter, { kind: fighterKinds.fiatCr42 }],
  ['IMAM Ro.57', Fighter, { kind: fighterKinds.imamRo57 }], ['Ju 87', DiveBomber, {}],
  ['He 111', LevelBomber, {}], ['Storch', Scout, {}], ['Potez 25', Potez, {}],
]) test(`${name} uses the standard impact, rebound, skid and cold wreck`, () => {
  const endings = []
  for (const fps of [30, 120]) {
    const body = new Aircraft({ ...options, x: 20, y: 20, groundAt: () => 2 })
    body.vx = body.forward * 12
    let impacts = 0, peak = -Infinity, firstX
    body.onCrash = () => impacts++
    body.setState('dead')
    for (let i = 0; i < fps * 8 && !body.settled; i++) {
      body.update(1 / fps)
      if (body.crashed) {
        firstX ??= body.x
        peak = Math.max(peak, body.y)
      }
    }
    assert.equal(body.crashed, true)
    assert.equal(body.settled, true)
    assert.equal(impacts, 1)
    assert.ok(peak > body.y + .01, 'there is a real rebound above the final resting position')
    assert.ok((body.x - firstX) * body.forward > .01, 'remaining momentum produces a forward skid')
    assert.equal(body.vx, 0)
    assert.equal(body.vy, 0)
    endings.push([body.x, body.y])
    const rest = [body.x, body.y]
    body.update(2)
    assert.deepEqual([body.x, body.y], rest)
    body.setState('wreck')
    body.update(1)
    assert.equal(body.state, 'wreck')
    assert.equal(body.vx, 0)
    assert.equal(body.vy, 0)
    assert.equal(impacts, 1, 'cold wreck does not replay the impact')
  }
  assert.ok(Math.abs(endings[0][0] - endings[1][0]) < .01, 'the skid is frame-rate independent')
  assert.equal(endings[0][1], endings[1][1])
})
