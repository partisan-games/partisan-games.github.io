import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let makeAircraft, makeGunCarrier
before(async() => {
  createPageElements()
  ;({ makeAircraft, makeGunCarrier } = await import('/core/actor/aircraft/enemies.js'))
})

test('each kind of enemy is the same body and view in every game that sends it', async() => {
  const { default: DiveBomber } = await import('/core/gameplay/bodies/aircraft/DiveBomber.js')
  const { default: LevelBomber } = await import('/core/gameplay/bodies/aircraft/LevelBomber.js')
  const { default: Scout } = await import('/core/gameplay/bodies/aircraft/Scout.js')
  const { default: Fighter } = await import('/core/gameplay/bodies/aircraft/Fighter.js')
  const { gunCarrierKinds } = await import('/core/gameplay/bodies/vehicles/GunCarrier.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const clock = new GameClock()
  const views = { projection: sideProjection({ pxPerMeter: 30, groundY: 400 }), camera: { cameraX: 0, cameraY: 0 } }
  for (const [kind, Body] of [['diveBomber', DiveBomber], ['bomber', LevelBomber], ['scout', Scout], ['fighter', Fighter]]) {
    const { body, view } = makeAircraft(kind, { x: 3, clock }, views)
    assert.ok(body instanceof Body, kind)
    assert.equal(body.x, 3, 'made with the options given')
    assert.ok(view, `${kind} is drawn`)
  }
  const [kind] = Object.keys(gunCarrierKinds)
  const { body } = makeGunCarrier(kind, { x: 5, clock }, views)
  assert.equal(body.kind, gunCarrierKinds[kind])
  assert.equal(body.x, 5)
})
