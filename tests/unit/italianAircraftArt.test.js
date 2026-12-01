import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { loadAtlas } from './helpers/atlas.js'

let Fighter, fighterKinds, PictureAircraftSprite, aircraftPictures, Airplane, italianAirplanePictures, sideProjection
before(async() => {
  createPageElements()
  ;({ default: Fighter, fighterKinds } = await import('/core/gameplay/bodies/aircraft/Fighter.js'))
  ;({ default: PictureAircraftSprite, aircraftPictures } = await import('/core/actor/aircraft/PictureAircraftSprite.js'))
  ;({ default: Airplane, italianAirplanePictures } = await import('/core/objects/Airplane.js'))
  ;({ sideProjection } = await import('/core/actor/projection.js'))
})

const context = () => {
  const draws = [], moves = [], rotations = []
  return { draws, moves, rotations, save() {}, restore() {}, scale() {},
    translate: (...args) => moves.push(args), rotate: angle => rotations.push(angle),
    drawImage: (...args) => draws.push(args) }
}

for (const name of ['fiatCr42', 'imamRo57']) test(`${name} damage stays airborne until impact, then its wreck rests on the ground in either direction`, t => {
  for (const yaw of [0, Math.PI]) {
    let crashes = 0
    const body = new Fighter({ kind: fighterKinds[name], x: 10, y: 6, yaw, onCrash: () => crashes++ })
    body.steer(body.forward * 2, 0)
    const projection = sideProjection({ pxPerMeter: 40, groundY: 400 })
    const picture = aircraftPictures[name]
    const view = new PictureAircraftSprite(body, { picture, projection })
    const burst = t.mock.method(view.burst, 'start', () => {})
    loadAtlas(view.sheet, picture.width, picture.height * 3)
    const ctx = context()
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[2], 0)
    body.takeHit(body.health.maximum * .45)
    view.render(ctx)
    assert.equal(ctx.draws.at(-1)[2], picture.height, 'permanent marks appear before the smoke threshold')
    body.setState('dead')
    body.update(.05)
    view.update(.05)
    view.render(ctx)
    assert.equal(body.crashed, false)
    assert.equal(ctx.draws.at(-1)[2], picture.height, 'a falling aircraft retains its damaged flight silhouette')
    for (let i = 0; i < 300 && !body.crashed; i++) {
      body.update(1 / 30)
      view.update(1 / 30)
    }
    view.render(ctx)
    assert.equal(crashes, 1)
    assert.equal(burst.mock.callCount(), 1)
    assert.equal(view.visible, true, 'the crash no longer removes an aircraft with a drawn wreck')
    assert.equal(ctx.draws.at(-1)[2], picture.height * 2)
    assert.equal(ctx.rotations.at(-1), 0, 'the ground wreck does not keep its nose-down falling angle')
    body.update(2)
    view.update(2)
    view.render(ctx)
    const { art } = view.sheet, sy = view.height / (art.bounds[3] - art.bounds[1])
    const cy = (art.bounds[1] + art.bounds[3]) / 2
    assert.equal(body.y, -.1, 'the wreck settles slightly into the soil')
    assert.ok(Math.abs(ctx.moves.at(-1)[1] - cy * sy + art.ground * sy - 404) < 1e-8)
    body.setState('wreck')
    view.update(0)
    view.render(ctx)
    assert.equal(view.burning, false, 'the selectable cold wreck has no fire')
    assert.equal(burst.mock.callCount(), 1, 'cold wreck selection does not replay the crash')
    const final = ctx.draws.at(-1)
    body.update(1)
    view.update(1)
    view.render(ctx)
    assert.deepEqual(ctx.draws.at(-1), final)
  }
})

for (const [key, file, width, height] of [['fiat', 'fiat-cr42', 544, 240], ['imam', 'imam-ro57', 916, 262]])
  test(`the Ustanak ${key} fly-by uses its damaged skin while falling and restores the original on reuse`, () => {
    const plane = new Airplane({ src: italianAirplanePictures[key], x: 300, y: 100, flammable: false })
    loadAtlas(plane, width, height)
    const size = [plane.width, plane.height]
    plane.die()
    assert.equal(plane.image.src.endsWith('/' + file + '-damaged.webp'), true)
    loadAtlas(plane, width, height)
    assert.deepEqual([plane.width, plane.height], size)
    plane.reset()
    assert.equal(plane.image.src.endsWith('/' + file + '.webp'), true)
    assert.equal(plane.alive, true)
  })

test('Italian fighters hit with their outline, rebound and skid before keeping their resting position', () => {
  for (const name of ['fiatCr42', 'imamRo57']) for (const yaw of [0, Math.PI]) for (const dt of [1 / 30, 1 / 120, .25]) {
    const impacts = []
    const body = new Fighter({ kind: fighterKinds[name], x: 10, y: 8, yaw, groundAt: () => 1,
      onCrash: point => impacts.push(point) })
    body.steer(body.forward * 10, 0)
    body.setState('dead')
    for (let i = 0; i < 1000 && !body.crashed; i++) {
      body.update(dt)
      if (!body.crashed) {
        const lowest = body.y - Math.abs(Math.sin(body.pitch)) * body.size.length / 2
          - Math.abs(Math.cos(body.pitch)) * body.size.height / 2
        assert.ok(lowest >= 1 - 1e-8, `${name}: the flight silhouette must not pass below the surface`)
      }
    }
    assert.equal(body.crashed, true)
    assert.equal(impacts.length, 1)
    assert.ok(Math.abs(impacts[0].x - body.x) < 1, 'the first contact starts the physical wreck motion')
    let peak = body.y
    for (let i = 0; i < 240; i++) {
      body.update(1 / 120)
      peak = Math.max(peak, body.y)
    }
    assert.ok(peak > .91 && peak < 1.5, 'impact produces a low rebound rather than freezing or launching the wreck')
    assert.ok((body.x - impacts[0].x) * body.forward > .05, 'remaining momentum produces a short forward skid')
    assert.equal(body.settled, true)
    assert.equal(body.vx, 0)
    assert.equal(body.vy, 0)
    assert.equal(body.y, .9, 'the settled wreck is ten centimetres below the local surface')
    const position = [body.x, body.y]
    for (let i = 0; i < 120; i++) body.update(dt)
    assert.deepEqual([body.x, body.y], position, 'the wreck never rises or moves after impact')
    assert.equal(impacts.length, 1)
  }
})
