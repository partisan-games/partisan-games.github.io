import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import art from '/core/actor/advanceArt.js'
import { duration, soldierAt, soldiers } from '/scenes/bitka/Battle.js'

/** A catalogue stage at 40 px a metre with its stand-in, keeping the soldier and the view a story puts on it. */
async function sideStage() {
  createPageElements()
  const { sideProjection } = await import('/core/actor/projection.js')
  const { default: Body } = await import('/core/gameplay/bodies/Body.js')
  return { width: 800, projection: sideProjection({ pxPerMeter: 40, groundY: 500 }), dummy: new Body({ x: 100 }),
    add(body, view) {
      Object.assign(this, { body, view })
    } }
}

/** The soldier of the story `id`, his view's atlas loaded, and what its next frame draws. */
async function staged(id, way = 1, combatView = 'side') {
  const stage = await sideStage()
  const { soldiers: stories } = await import('/catalog/stories/advance.js')
  stories.find(story => story.id === id).create(stage, way, combatView)
  const { body, view } = stage
  for (const { image } of view.sheets) Object.defineProperty(image, 'naturalWidth', { value: 2784 })
  const frame = () => {
    const draws = []
    view.render({ save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args.slice(1, 5)) })
    return draws.at(-1)
  }
  return { body, view, frame }
}

test('the scene selects every intended infantry pose and the right fire clip after kneeling', () => {
  const seen = Object.fromEntries(['gunner', 'rifleman', 'backpack', 'officer'].map(kind => [kind, new Set()]))
  for (let frame = 0; frame / 120 < duration; frame++) for (const soldier of soldiers) {
    const unit = soldierAt(soldier, frame / 120)
    seen[unit.kind].add(unit.pose)
    assert.ok(art[unit.kind].clips[unit.pose])
    assert.ok(unit.poseTime >= 0)
    if (unit.shotAge < .42) assert.ok(art[unit.kind].clips[unit.shot].muzzles.length)
  }
  assert.deepEqual([...seen.officer].sort(), ['walk', 'work'])
  assert.deepEqual([...seen.backpack].sort(), ['attack', 'walk'])
  assert.deepEqual([...seen.gunner].sort(), ['attack', 'walk'])
  assert.deepEqual([...seen.rifleman].sort(), ['aimWalk', 'attack', 'crouchAttack', 'crouchWalk', 'kneel', 'walk'])
})

test('the rifleman raises his rifle before firing without resetting the marching phase', () => {
  const rifleman = soldiers.find(soldier => soldier.kind === 'rifleman')
  const march = soldierAt(rifleman, rifleman.phase - .11)
  const raising = soldierAt(rifleman, rifleman.phase - .09)
  const fire = soldierAt(rifleman, rifleman.phase + .01)
  assert.equal(march.pose, 'walk')
  assert.equal(raising.pose, 'aimWalk')
  assert.ok(raising.poseTime > march.poseTime)
  assert.equal(fire.pose, 'attack')
})

test('the advancing rifleman plants his feet to kneel and shoot, then advances with the crouch walk', () => {
  const soldier = soldiers.find(soldier => soldier.crouchAt !== undefined)
  const kneel = [soldierAt(soldier, soldier.crouchAt + .01), soldierAt(soldier, soldier.crouchAt + .15)]
  assert.ok(kneel.every(pose => pose.pose === 'kneel' && pose.shotAge === Infinity))
  assert.ok(Math.abs(kneel[0].x - kneel[1].x) < 1e-8, 'knees do not slide during the transition')
  const walk = [soldierAt(soldier, 6.45), soldierAt(soldier, 6.55)]
  assert.ok(walk.every(pose => pose.pose === 'crouchWalk'))
  assert.ok(Math.abs(walk[1].x - walk[0].x - soldier.speed * .5 * .1) < 1e-8)
  assert.ok(walk[1].poseTime > walk[0].poseTime, 'stepping follows actual distance')
  const shotAt = soldier.phase + Math.ceil((soldier.crouchAt + .175 - soldier.phase) / soldier.interval) * soldier.interval
  const fire = [soldierAt(soldier, shotAt + .02), soldierAt(soldier, shotAt + .10)]
  assert.ok(fire.every(pose => pose.pose === 'crouchAttack'))
  assert.ok(Math.abs(fire[0].x - fire[1].x) < 1e-8, 'the firing pose stays planted')
  assert.ok(Math.abs(fire[0].x - fire[0].shotX) < 1e-8, 'the muzzle stays with the stationary shooter')
  const standingShot = [soldierAt(soldier, soldier.phase + .02), soldierAt(soldier, soldier.phase + .10)]
  assert.ok(Math.abs(standingShot[0].x - standingShot[1].x) < 1e-8)
  const still = soldierAt({ ...soldier, speed: 0 }, 6.5)
  assert.equal(still.pose, 'crouch')
  assert.equal(still.x, soldier.x)
})

test('the catalogue rifleman kneels, walks crouched at his crouching pace and aims from the crouch', async() => {
  for (const way of [1, -1]) {
    const { body, view, frame } = await staged('advance-strelac', way)
    body.setState('kneel')
    view.update(0)
    assert.equal(view.animation.name, 'kneel')
    body.update(.2)
    view.update(.2)
    assert.equal(body.crouched, true)
    assert.equal(view.animation.name, 'crouch')
    body.setState('move')
    body.update(.1)
    view.update(.1)
    assert.equal(view.animation.name, 'crouchWalk')
    assert.equal(frame()[1], art.rifleman.clips.crouchWalk.row * (art.rifleman.height + 8) + 4)
    assert.ok(Math.abs(body.vx - way * body.speed * body.kind.kneel.pace) < 1e-9)
    assert.equal(view.attackName, 'crouchAttack')
    body.setState('standUp')
    body.update(.2)
    view.update(.2)
    assert.equal(body.state, 'move', 'he rises and walks on')
    assert.equal(view.animation.name, 'walk')
  }
})

test('advance art descriptors preserve actor dimensions while exposing the new infantry reactions', () => {
  assert.equal(art.rifleman.standingPixels, 155)
  assert.ok(art.rifleman.clips.hit && art.rifleman.clips.dead)
  assert.ok(art.gunner.standingPixels >= 160)
  assert.ok(art.gunner.clips.hit && art.gunner.clips.dead)
  assert.ok(art.backpack.standingPixels >= 160)
  assert.ok(art.backpack.clips.hit && art.backpack.clips.dead)
  assert.ok(art.officer.standingPixels >= 160)
  assert.ok(art.officer.clips.hit && art.officer.clips.dead)
  assert.deepEqual([art.tank.width, art.tank.height, art.tank.standingPixels], [542, 282, 182])
  assert.deepEqual(art.tank.anchor, { x: 200, y: 282 })
  assert.deepEqual(art.tank.crewAnchor, { x: 206, y: 120 })
  assert.deepEqual([art.commander.width, art.commander.height, art.commander.standingPixels], [104, 128, 76])
  assert.deepEqual(art.commander.anchor, { x: 34, y: 84 })
})

for (const [id, hitY, finalFrame] of [
  ['advance-strelac', 604, [700, 804, 224, 192]],
  ['advance-mitraljezac', 224, [796, 444, 256, 212]],
  ['advance-strelac-ranac', 224, [892, 444, 288, 212]],
  ['advance-podoficir', 224, [892, 444, 288, 212]],
]) test(`${id} shows a hit and holds the final grounded death frame`, async() => {
  const { body, view, frame } = await staged(id)
  body.takeHit(1)
  view.update(.1)
  assert.equal(frame()[1], hitY)
  body.takeHit(1000)
  body.update(2)
  view.update(2)
  assert.deepEqual(frame(), finalFrame)
  body.update(5)
  view.update(5)
  assert.deepEqual(frame(), finalFrame)
})

test('the actual shared view animates tracks and commander and mirrors their placement together', async() => {
  createPageElements()
  const { default: AdvanceSprite } = await import('/core/actor/AdvanceSprite.js')
  const sprite = new AdvanceSprite('tank')
  for (const { image } of sprite.children) Object.defineProperty(image, 'naturalWidth', { value: 100 })
  const draws = []
  const ctx = {
    save() {},
    restore() {},
    scale(flip) {
      draws.at(-1).flip = flip
    },
    translate(x, y) {
      draws.push({ x, y })
    },
    drawImage(image, column, row) {
      Object.assign(draws.at(-1), { image, column, row })
    },
  }
  const pose = { name: 'drive', x: 200, y: 150, scale: 40 }
  sprite.draw(ctx, { ...pose, time: 0 })
  sprite.draw(ctx, { ...pose, time: .35, flip: -1 })
  const mount = (art.tank.crewAnchor.x - art.tank.anchor.x) * 40 * 2.27 / art.tank.standingPixels
  assert.deepEqual(draws.map(({ flip, x }) => [flip, x]), [[1, 200], [1, 200 + mount], [-1, 200], [-1, 200 - mount]])
  assert.equal(draws[0].row, 294)
  assert.notEqual(draws[0].column, draws[2].column)
  assert.equal(draws[1].image, sprite.crew.image)
  assert.notEqual(draws[1].column, draws[3].column)
})

test('tank frames are sampled inside transparent gutters without changing their drawing bounds', async() => {
  createPageElements()
  const { default: AdvanceSprite } = await import('/core/actor/AdvanceSprite.js')
  const sprite = new AdvanceSprite('tank')
  Object.defineProperty(sprite.sheet.image, 'naturalWidth', { value: 3300, configurable: true })
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage: (...args) => draws.push(args.slice(1)) }
  assert.equal(art.tank.gutter, 4)
  for (const flip of [1, -1]) for (const scale of [40, 320]) {
    draws.length = 0
    for (let i = 0; i < 6; i++) sprite.draw(ctx, {
      name: 'drive', time: i * .095 + .01, x: 200, y: 150, scale, flip, crewVisible: false,
    })
    assert.deepEqual(draws.map(rect => rect.slice(0, 4)), Array.from({ length: 6 }, (_, i) => [4 + i * 550, 294, 542, 282]))
    const size = scale * 2.27 / 182
    assert.ok(draws.every(rect => rect[4] === -200 * size && rect[5] === -282 * size
      && rect[6] === 542 * size && rect[7] === 282 * size))
    draws.length = 0
    sprite.draw(ctx, { name: 'idle', time: 0, x: 200, y: 150, scale, flip, crewVisible: false })
    assert.deepEqual(draws[0].slice(0, 4), [4, 4, 542, 282])
  }
})

test('the Panzer catalogue runs the commander hit and fall independently of the tracks', async() => {
  createPageElements()
  const { vehicles } = await import('/catalog/stories/advance.js')
  const story = vehicles.find(({ id }) => id === 'panzer-iii')
  for (const way of [1, -1]) {
    const actor = story.create({ width: 800, groundY: 500, add() {} }, way)
    const [tank, commander] = actor.children
    for (const { image } of actor.children) Object.defineProperty(image, 'naturalWidth', { value: 672 })
    const draws = [], anchors = [], flips = []
    const ctx = { save() {}, restore() {}, translate: (...at) => anchors.push(at), scale: flip => flips.push(flip),
      drawImage: (image, x, y) => draws.push([image, x, y]) }
    assert.ok(actor.states.includes('Komandir pogođen'))
    assert.equal(actor.acts, undefined)
    actor.setState('drive')
    actor.update(.11)
    actor.setState('Komandir pogođen')
    assert.equal(actor.state, 'Komandir pogođen')
    actor.render(ctx)
    actor.update(.07)
    actor.render(ctx)
    actor.update(.1)
    actor.render(ctx)
    actor.update(1)
    actor.render(ctx)
    actor.update(.5)
    actor.render(ctx)
    assert.deepEqual(draws.filter(([image]) => image === commander.image).map(([, x, y]) => [x, y]),
      [[4, 140], [116, 140], [4, 276], [452, 276], [452, 276]])
    assert.ok(draws.filter(([image]) => image === tank.image).every(([, , y]) => y === 294))
    assert.equal(draws[0][1], 554, 'switching states keeps the current drive frame')
    assert.ok(new Set(draws.filter(([image]) => image === tank.image).map(([, x]) => x)).size > 1)
    assert.ok(flips.every(flip => flip === way))
    assert.ok(anchors.filter((_, i) => i % 2).every(([x, y]) => x === anchors[1][0] && y === anchors[1][1]))
    actor.setState('idle')
    actor.render(ctx)
    assert.deepEqual(draws.at(-1), [commander.image, 4, 4])
  }
})

test('the Panzer catalogue fires from the existing barrel tip in both directions', async() => {
  createPageElements()
  const { vehicles } = await import('/catalog/stories/advance.js')
  const story = vehicles.find(({ id }) => id === 'panzer-iii')
  for (const way of [1, -1]) {
    const actor = story.create({ width: 800, groundY: 500, add() {} }, way)
    for (const { image } of actor.children) Object.defineProperty(image, 'naturalWidth', { value: 672 })
    const flash = actor.children.find(clip => clip.art.src.endsWith('plamen-pucnja-sprites.webp'))
    const draws = []
    let point
    const ctx = {
      save() {}, restore() {}, scale() {},
      translate(...xy) {
        point = xy
      },
      drawImage: (image, x, y) => draws.push([image, point, x, y]),
    }
    actor.setState('attack')
    actor.render(ctx)
    const size = 40 * 2.27 / 182
    assert.deepEqual(draws.at(-1), [flash.image, [400 + 201 * size * way, 500 - 133 * size], 0, 0])
    actor.update(.25)
    actor.render(ctx)
    assert.equal(draws.filter(([image]) => image === flash.image).length, 1)
  }
})

for (const combatView of ['side', 'front']) test(`the catalogue gunner fires a stream of rounds with recoil in ${combatView}, one recording for every five`, async t => {
  const { body, view } = await staged('advance-mitraljezac', 1, combatView)
  const shots = t.mock.method(view.shotSound, 'play', () => {})
  body.setState('attack')
  for (let i = 0; i < 33; i++) {
    body.update(1 / 30)
    view.update(1 / 30)
  }
  assert.ok(body.shotsFired >= 7)
  assert.equal(shots.mock.callCount(), Math.ceil(body.shotsFired / 5))
  assert.equal(view.animation.name, 'attack')
})

test('the T-34-85 catalogue uses the prepared drive and fire rows with a shared ground anchor', async() => {
  createPageElements()
  const { vehicles } = await import('/catalog/stories/advance.js')
  const story = vehicles.find(({ id }) => id === 't34-85')
  const { width, height, anchor, standingPixels } = art.t34
  for (const way of [1, -1]) {
    const actor = story.create({ width: 800, groundY: 500, add() {} }, way)
    const [{ image }] = actor.children
    Object.defineProperty(image, 'naturalWidth', { value: 4080 })
    const draws = [], flips = [], flashes = []
    const ctx = { save() {}, restore() {}, translate() {}, scale: flip => flips.push(flip),
      drawImage: (...args) => draws.push(args.slice(1)), fillRect: (...args) => flashes.push(args),
      createRadialGradient: () => ({ addColorStop() {} }) }
    actor.setState('drive')
    actor.update(.2)
    actor.render(ctx)
    actor.setState('attack')
    actor.render(ctx)
    actor.update(.06)
    actor.render(ctx)
    assert.deepEqual(draws.map(rect => rect.slice(0, 4)),
      [[1364, 252, width, height], [4, 500, width, height], [684, 500, width, height]])
    const size = 40 * 2.72 / standingPixels
    assert.ok(draws.every(rect => rect[4] === -anchor.x * size && rect[5] === -anchor.y * size))
    assert.ok(flips.every(flip => flip === way))
    assert.equal(flashes[0][0] + (way < 0 ? flashes[0][2] : 0), Math.round(400 + way * 390 * size))
  }
})

test('the Panzer and T-34 catalogue use the same hull for burning and cold wrecks', async t => {
  createPageElements()
  const { vehicles } = await import('/catalog/stories/advance.js')
  const { default: Flame } = await import('/core/actor/Flame.js')
  const effects = []
  const effectSpy = {
    render(smoke = false) {
      if (this.sparks.length) effects.push(smoke)
    },
  }
  t.mock.method(Flame.prototype, 'render', effectSpy.render)
  for (const id of ['panzer-iii', 't34-85']) {
    const story = vehicles.find(vehicle => vehicle.id === id)
    const actor = story.create({ width: 800, groundY: 500, add() {} }, 1)
    const hull = actor.children[0]
    const condition = actor.children.find(clip => clip.art.clips.damaged)
    for (const { image } of actor.children) Object.defineProperty(image, 'naturalWidth', { value: 672 })
    const draws = []
    const ctx = { save() {}, restore() {}, translate() {}, scale() {},
      drawImage(image, x, y) {
        draws.push([image, x, y])
      } }
    actor.setState('drive')
    assert.ok(actor.states.includes('wreck'))
    assert.equal(actor.takeHit(10), false)
    assert.equal(actor.health.current, 90)
    actor.render(ctx)
    assert.deepEqual(draws.slice(0, 2), [[hull.image, 4, id === 'panzer-iii' ? 294 : 252], [condition.image, 4, 4]])
    draws.length = 0
    actor.update(.1)
    actor.render(ctx)
    assert.equal(draws[0][1], id === 'panzer-iii' ? 554 : 684)
    assert.deepEqual(draws[1], [condition.image, 4, 4])
    draws.length = 0

    if (id === 'panzer-iii') assert.equal(actor.takeHit(90), true)
    else actor.setState('dead')
    assert.equal(actor.health.current, 0)
    assert.equal(actor.state, 'dead')
    actor.render(ctx)
    actor.setState('drive')
    actor.update(.5)
    actor.render(ctx)
    const wreckX = id === 'panzer-iii' ? 554 : 684
    assert.deepEqual(draws, [[condition.image, wreckX, 4], [condition.image, wreckX, 4]])
    assert.deepEqual(effects.splice(0), [true, false])
    actor.setState('wreck')
    actor.update(.5)
    actor.render(ctx)
    assert.equal(actor.state, 'wreck')
    assert.deepEqual(draws.at(-1), [condition.image, wreckX, 4])
    assert.deepEqual(effects, [])
  }
})

test('a signaling NCO stays planted, never fires, and resumes his own marching phase', () => {
  for (const soldier of soldiers.filter(unit => unit.kind === 'officer')) for (const at of soldier.signals) {
    const start = soldierAt(soldier, at + .01), end = soldierAt(soldier, at + 1.39)
    assert.equal(start.pose, 'work')
    assert.equal(end.pose, 'work')
    assert.equal(start.shotAge, Infinity)
    assert.ok(Math.abs(start.x - end.x) < 1e-8)
    const resumed = soldierAt(soldier, at + 1.5)
    assert.equal(resumed.pose, 'walk')
    assert.ok(resumed.x > end.x)
  }
})

test('the new catalog actors walk and signal from their own atlases in both directions', async() => {
  for (const [id, kind, state, clip] of [['advance-strelac-ranac', 'backpack', 'move', 'walk'], ['advance-podoficir', 'officer', 'work', 'work']])
    for (const way of [1, -1]) {
      const { body, view } = await staged(id, way)
      assert.equal(view.sheetOf(clip).art.src, art[kind].src)
      assert.equal(view.sheetOf(clip).art.clips[clip], art[kind].clips[clip])
      if (kind === 'officer') assert.ok(!body.states.includes('attack'))
      assert.equal(view.way, way)
      body.setState(state)
      view.update(0)
      assert.equal(view.animation.name, clip)
    }
})

test('the NCO shares his march between combat views and signals without gaining a shooting action', async() => {
  const { advanceOfficerViews } = await import('/core/actor/advanceArt.js')
  assert.equal(advanceOfficerViews.front.parts, advanceOfficerViews.side.parts)
  for (const combatView of ['side', 'front']) {
    const { body, view, frame } = await staged('advance-podoficir', 1, combatView)
    const selected = advanceOfficerViews[combatView]
    assert.equal(view.art, selected)
    assert.ok(!body.states.includes('attack'))
    assert.equal(view.has('attack'), false)
    assert.equal(view.sheetOf('walk').art.clips.walk, art.officer.clips.walk)
    assert.equal(selected.bounds[3] - selected.bounds[1], art.officer.standingPixels)
    assert.equal(selected.anchor.y, selected.bounds[3])
    body.setState('work')
    body.update(.8)
    view.update(.8)
    assert.equal(view.animation.name, 'work')
    const column = combatView === 'front' ? 2 : 3
    assert.deepEqual(frame(), [column * (selected.width + 8) + 4, selected.height + 12, selected.width, selected.height])
    body.setState('move')
    view.update(0)
    assert.equal(view.animation.name, 'walk')
    body.takeHit(1)
    view.update(0)
    assert.equal(view.animation.name, 'hit')
    body.takeHit(body.health.maximum)
    body.update(1)
    view.update(1)
    assert.equal(view.animation.name, 'dead')
    const row = combatView === 'front' ? 3 : 2
    assert.deepEqual(frame(), [3 * (selected.width + 8) + 4, row * (selected.height + 8) + 4, selected.width, selected.height])
  }
})
