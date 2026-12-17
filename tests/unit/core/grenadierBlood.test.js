import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadAtlas } from '../helpers/atlas.js'

let SideSoldier, sideSoldiers, grenadeThrow, SideSoldierSprite, grenadierArt, grenadier2Art, World, Renderer2D, topProjection
before(async() => {
  createPageElements()
  ;[SideSoldier, SideSoldierSprite, World, Renderer2D] = await Promise.all([
    import('/core/gameplay/bodies/soldiers/SideSoldier.js'), import('/core/actor/soldiers/SideSoldierSprite.js'),
    import('/core/World.js'), import('/core/Renderer2D.js'),
  ]).then(modules => modules.map(module => module.default))
  ;({ topProjection } = await import('/core/actor/projection.js'))
  ;({ grenadeThrow, sideSoldiers } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js'))
  ;({ grenadierArt, grenadier2Art } = await import('/core/actor/soldiers/grenadierArt.js'))
})

function scene(art = grenadierArt) {
  const body = new SideSoldier({ kind: sideSoldiers.grenadier, x: 2.5, z: 3 })
  const view = new SideSoldierSprite(body, { projection: topProjection({ pxPerMeter: 40 }), art, z: -1 })
  loadAtlas(view.sheets[0], 2112, 792)
  for (const sheet of view.sheets.slice(1)) loadAtlas(sheet, 1056, 264)
  loadAtlas(view.blood, 512, 64)
  loadAtlas(view.blood.stain, 96, 48)
  const world = new World()
  world.add(body, view)
  world.update(0, 0)
  return { body, view, world }
}

function live(world, seconds, fps) {
  for (let i = 0; i < Math.round(seconds * fps); i++) world.update(1 / fps, 0)
}

/** The atlas cell a view draws now. */
const drawnCell = view => {
  const draws = []
  view.render({ save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args) })
  return draws[0].slice(0, 5)
}

test('the refined original grenadier is the game default and Bombas 2 stays a separate catalogue entry', async t => {
  const { soldiers } = await import('/catalog/stories/krupanj.js')
  const { view, world } = scene()
  t.after(() => world.end())
  assert.ok(view.sheets[0].image.src.endsWith('/bombas-original-dorada.webp'))
  for (const [name, time, sample] of [['idle', 0, { row: 0, frame: 0 }], ['walk', .799, { row: 1, frame: 7 }],
    ['dead', .6, { row: 0, frame: 7 }]]) assert.deepEqual(view.sheets[0].sample(name, time), sample)
  assert.equal(soldiers.find(story => story.id === 'bombas').art, grenadierArt)
  const second = soldiers.find(story => story.id === 'bombas-2')
  assert.equal(second.name, 'Bombaš (puška)')
  assert.equal(second.art, grenadier2Art)
})

test('the original grenadier breathes through four whole poses slowly while remaining planted', t => {
  const { body, view, world } = scene()
  t.after(() => world.end())
  const position = [body.x, body.y, body.z]
  const cells = []
  for (const dt of [.35, .7, .7, .7, .7]) {
    world.update(dt)
    assert.equal(body.state, 'idle')
    assert.equal(view.animation.name, 'idle')
    assert.deepEqual([body.x, body.y, body.z], position)
    cells.push(drawnCell(view).slice(1, 3))
  }
  assert.deepEqual(cells, [[4, 4], [268, 4], [532, 4], [796, 4], [4, 4]])
  assert.deepEqual(grenadier2Art.clips.idle.ms, [150, 150, 150, 150], 'Bombas 2 retains its original timing')
})

test('the detailed grenadier draws all 24 padded poses from one real atlas at the shared scale', async t => {
  for (const art of [grenadierArt, grenadier2Art]) {
    const { readFile } = await import('node:fs/promises')
    const bytes = await readFile('assets/images/' + art.src)
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L')
    const dimensions = bytes.readUInt32LE(21)
    assert.deepEqual([(dimensions & 0x3fff) + 1, (dimensions >>> 14 & 0x3fff) + 1], [2112, 792])
    const { body, view, world } = scene(art)
    t.after(() => world.end())
    const frames = new Set()
    const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => {
      assert.deepEqual(args.slice(3, 5), [256, 256])
      assert.equal((args[1] - 4) % 264, 0)
      assert.equal((args[2] - 4) % 264, 0)
      frames.add(`${args[1]},${args[2]}`)
    } }
    for (const [name, { ms }] of Object.entries(art.clips)) {
      let start = 0
      for (const length of ms) {
        view.sheets[0].draw(ctx, { name, time: (start + length / 2) / 1000, x: 0, y: 0, scaleX: 1 })
        start += length
      }
    }
    assert.equal(frames.size, 24)
    const catalogue = new SideSoldierSprite(body, { projection: topProjection({ pxPerMeter: 100 }), art })
    assert.equal(art.standingPixels * catalogue.scale, 180)
  }
})

test('a nonlethal hit keeps the actual grenade pose before and after release, both directions', t => {
  for (const art of [grenadierArt, grenadier2Art]) for (const facing of [-1, 1]) for (const time of [grenadeThrow.release * .8,
    (grenadeThrow.release + grenadeThrow.duration) / 2]) {
    const { body, view, world } = scene(art)
    t.after(() => world.end())
    body.face(facing)
    if (time !== null) {
      body.shoot()
      world.update(time)
    }
    const expected = drawnCell(view)
    const flying = body.grenade.active
    body.takeHit(.1)
    world.update(0)
    view.update(.08)
    assert.deepEqual(drawnCell(view), expected, 'the hit draws the real idle/throw pose, including its equipment')
    assert.equal(body.grenade.active, flying)
    assert.equal(view.hitReaction, undefined, 'the replacement atlas with the missing grenade is not loaded')
  }
})

test('both grenadiers flinch through their own drawn poses, recover, and let death interrupt the hit', t => {
  for (const art of [grenadierArt, grenadier2Art]) {
    const { body, view, world } = scene(art)
    t.after(() => world.end())
    const position = [body.x, body.y, body.z]
    body.takeHit(.1)
    world.update(0)
    const columns = []
    for (const dt of [0, .075, .08, .08]) {
      world.update(dt)
      assert.equal(view.animation.name, 'hit')
      assert.deepEqual([body.x, body.y, body.z], position)
      const [image, x] = drawnCell(view)
      assert.equal(image, view.sheets[1].image)
      columns.push(x)
    }
    assert.deepEqual(columns, [4, 268, 532, 796])
    world.update(.1)
    assert.equal(view.animation.name, 'idle')
    assert.equal(drawnCell(view)[0], view.sheets[0].image)
    body.takeHit(.1)
    world.update(0)
    assert.equal(view.animation.name, 'hit')
    body.takeHit(body.health.current)
    world.update(0)
    assert.equal(view.animation.name, 'dead')
    assert.equal(drawnCell(view)[0], view.sheets[0].image)
  }
})

test('the throw sounds once when the grenade actually leaves the hand', t => {
  const { body, view, world } = scene()
  const cue = t.mock.method(view.shotSound, 'play', () => {})
  body.shoot()
  live(world, grenadeThrow.release - .1, 30)
  assert.equal(cue.mock.callCount(), 0)
  live(world, .2, 30)
  assert.equal(cue.mock.callCount(), 1)
})

test('both grenadiers release the flying grenade from their drawn hand in both directions', t => {
  for (const art of [grenadierArt, grenadier2Art]) for (const facing of [-1, 1]) {
    const { body, view, world } = scene(art)
    body.face(facing)
    let released
    const launch = body.grenade.launch.bind(body.grenade)
    t.mock.method(body.grenade, 'launch', (point, velocity) => {
      released = { ...point }
      launch(point, velocity)
    })
    body.shoot()
    world.update(grenadeThrow.release - .001, 0)
    assert.equal(released, undefined)
    const pose = () => view.sheets[0].sample(view.animation.name, view.animation.time)
    assert.deepEqual(pose(), { row: 2, frame: 3 }, 'the last held-grenade frame precedes release')
    world.update(.001, 0)
    assert.ok(released)
    assert.deepEqual(pose(), { row: 2, frame: 4 }, 'release selects the empty-hand frame')
    const { releaseHand, anchor } = art
    const hand = view.anchorAt(art)
    const drawn = { x: hand.x + facing * (releaseHand.x - anchor.x) * view.scale, y: hand.y + (releaseHand.y - anchor.y) * view.scale }
    const ground = view.projection.point(released)
    assert.ok(Math.hypot(drawn.x - ground.x, drawn.y - (ground.y - view.projection.length(released.y))) < 1e-8)
    const flight = view.children.find(child => child.grenade === body.grenade)
    assert.ok(flight.image.src.endsWith('/bombas-throw-right-sprites.webp'), 'flight uses the original drawn grenade')
  }
})

test('grenadier blood descends during the fall and leaves only a stain on the ground', t => {
  const { body, view, world } = scene()
  const hit = t.mock.method(view.hitSound, 'play', () => {})
  assert.equal(view.blood.visible, false)
  assert.equal(view.blood.stain.visible, false)
  body.takeHit(body.health.current)
  world.update(0, 0)
  const startY = view.blood.y
  assert.equal(view.blood.visible, true)
  world.update(.15, 0)
  assert.ok(view.blood.y > startY, 'the airborne burst moves down, rather than holding its hit position')
  world.update(.2, 0)
  assert.equal(view.blood.stain.visible, true, 'a stain appears as the first drops meet the ground')
  const paused = [view.blood.y, view.blood.age, view.blood.stain.scaleX]
  world.update(0, 0)
  assert.deepEqual([view.blood.y, view.blood.age, view.blood.stain.scaleX], paused)
  world.update(.35, 0)
  assert.equal(view.blood.visible, false, 'no frozen airborne last frame remains after the body falls')
  assert.equal(view.blood.stain.visible, true)
  const stain = { x: view.blood.stain.x, y: view.blood.stain.y, scale: view.blood.stain.scaleY }
  assert.ok(Math.abs(stain.y + view.blood.stain.height / 3 - (view.y + view.height / 2)) < 1e-9,
    'the pool ground anchor rests on the same contact plane as the fallen body')
  world.update(3, 0)
  assert.deepEqual({ x: view.blood.stain.x, y: view.blood.stain.y, scale: view.blood.stain.scaleY }, stain)
  assert.equal(hit.mock.callCount(), 1, 'death and the blood effect are not restarted')
})

test('blood settles identically at 30/60/120 Hz or after one long step, and a fresh actor has no stain', () => {
  const settled = []
  for (const fps of [30, 60, 120, null]) {
    const { body, view, world } = scene()
    body.takeHit(body.health.current)
    world.update(0, 0)
    if (fps) live(world, .8, fps)
    else world.update(.8, 0)
    assert.equal(view.blood.visible, false)
    assert.equal(view.blood.stain.visible, true)
    assert.deepEqual(view.sheets[0].sample('dead', view.animation.time), { row: 0, frame: 7 })
    settled.push([view.blood.stain.x, view.blood.stain.y, view.blood.stain.scaleX, view.blood.stain.scaleY])
  }
  for (const result of settled) assert.deepEqual(result, settled[0])
  const fresh = scene()
  assert.equal(fresh.view.blood.visible, false)
  assert.equal(fresh.view.blood.stain.visible, false)
})

test('the renderer clips falling drops at the contact plane and draws the pool underneath the body', () => {
  const { body, view, world } = scene()
  body.takeHit(body.health.current)
  world.update(.35, 0)
  const drawn = [], clips = []
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, beginPath() {}, clip() {},
    rect: (...args) => clips.push(args), drawImage: image => drawn.push(image),
  }
  const renderer = new Renderer2D({ canvas: { width: 800, height: 600, getContext: () => ctx } })
  renderer.drawObjects(world.objects)
  assert.deepEqual(drawn, [view.blood.stain.image, view.sheets[0].image, view.blood.image])
  assert.equal(clips.length, 1)
  const [, top, , height] = clips[0]
  assert.ok(top + height <= view.y + view.height / 2 + 1e-9, 'no drops are drawn below the ground')
  world.update(1, 0)
  drawn.length = 0
  renderer.drawObjects(world.objects)
  assert.deepEqual(drawn, [view.blood.stain.image, view.sheets[0].image], 'the settled state contains no suspended drops')
  const exposedEdge = (view.blood.stain.x - view.x) * body.forward + view.blood.stain.width / 2
  assert.ok(exposedEdge > view.width / 2,
    'the pool reaches beyond the head side of the corpse instead of being hidden underneath it')
  world.update(30, 0)
  drawn.length = 0
  renderer.drawObjects(world.objects)
  assert.deepEqual(drawn, [view.blood.stain.image, view.sheets[0].image], 'the ground stain still renders long after death')
})
