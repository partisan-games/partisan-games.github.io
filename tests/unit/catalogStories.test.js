import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

let Stage2D, kinds

before(async() => {
  createPageElements()
  ;({ default: Stage2D } = await import('/catalog/Stage2D.js'))
  ;({ default: kinds } = await import('/catalog/stories/index.js'))
})

const stories = () => kinds.flatMap(kind => kind.stories.map(story => ({ kind, story })))

test('every 2D soldier gets its catalogue view from its reusable atlas', () => {
  const kind = kinds.find(({ id }) => id === 'vojnici')
  for (const story of kind.stories) {
    assert.ok(story.art.src || story.art.picture, story.id)
    assert.ok(['side', 'front', 'rear', 'top'].includes(story.art.view), story.id)
    assert.equal(story.view, story.art.view, story.id)
  }
})

test('soldier atlases and supplementary poses declare their own view outside the catalogue', async() => {
  const modules = await Promise.all([
    '/core/actor/spriteArt.js', '/core/actor/ustanakArt.js', '/core/actor/actionArt.js',
    '/core/actor/reinforcementArt.js', '/core/actor/advanceArt.js', '/core/actor/artillery/crewArt.js',
    '/core/actor/soldiers/cetnikArt.js', '/core/actor/soldiers/courierArt.js',
    '/core/actor/soldiers/flagBearerArt.js', '/core/actor/soldiers/frontEnemyArt.js',
    '/core/actor/soldiers/frontStandingArt.js', '/core/actor/soldiers/machineGunnerArt.js',
    '/core/actor/soldiers/MortarCrewSprite.js', '/core/actor/soldiers/GrenadierSprite.js',
    '/core3d/actor/soldiers/CoverSoldierSprite.js', '/core3d/actor/soldiers/ParachutistSprite.js',
  ].map(file => import(file)))
  const seen = new Set()
  function check(value) {
    if (!value || typeof value !== 'object' || seen.has(value)) return
    seen.add(value)
    const source = value.src ?? value.picture
    if (typeof source === 'string' && /game-ready\/(vojnici\/|artiljerija\/.*(crew|posada))/.test(source))
      assert.ok(['side', 'front', 'rear', 'top'].includes(value.view), source)
    for (const child of Object.values(value)) check(child)
  }
  modules.forEach(check)
})

test('2D soldiers share the catalogue scale across views and reset to it after zooming', async t => {
  const { dimensionOf, soldierPreviewScale } = await import('/catalog/catalog.js')
  const { default: scales } = await import('/catalog/scales.js')
  for (const { kind, story } of stories()) {
    const expected = kind.id === 'vojnici' && dimensionOf(story) === '2d' ? 100 : undefined
    assert.equal(soldierPreviewScale(kind, story), expected, story.id)
  }
  for (const pxPerMeter of [scales.side, scales.front]) {
    const stage = new Stage2D({ pxPerMeter, previewPixelsPerMeter: scales.soldierPreview })
    stage.clear = () => {}
    t.after(() => stage.end())
    const figureHeight = stage.projection.length(1.8)
    assert.equal(figureHeight, 1.8 * pxPerMeter)
    assert.equal(figureHeight * stage.zoom, 180)
    stage.zoomBy(2)
    assert.equal(figureHeight * stage.zoom, 360)
    stage.resetView()
    assert.equal(figureHeight * stage.zoom, 180)
  }
})

test('the overhead soldier stays centred when enlarged to the catalogue scale', async t => {
  const { fromAbove } = await import('/catalog/stories/helpers.js')
  const stage = new Stage2D({ pxPerMeter: 40, previewPixelsPerMeter: 100 })
  stage.clear = () => {}
  t.after(() => stage.end())
  fromAbove(stage)
  const translations = []
  stage.renderer.ctx = { save() {}, restore() {}, scale() {}, translate: (...point) => translations.push(point) }
  stage.renderer.drawObjects = () => {}
  stage.render()
  assert.deepEqual(translations[0], [stage.width / 2, stage.height / 2])
})

test('the 3D catalogue stage frames a 2D soldier billboard at 100 pixels per metre', async() => {
  const { Group, PerspectiveCamera, Sprite, Vector3 } = await import('three')
  const { default: Stage3D } = await import('/catalog/Stage3D.js')
  const sprite = new Sprite()
  sprite.center.set(.5, 0)
  sprite.scale.set(1, 1.8, 1)
  const group = new Group().add(new Sprite(), sprite)
  group.children[0].visible = false
  group.position.set(3, 2, 1)
  const height = 600
  const camera = new PerspectiveCamera(75, 1, .1, 1000)
  const stage = {
    camera,
    previewPixelsPerMeter: 100,
    renderer: { getSize: size => size.set(height, height) },
    controls: { target: new Vector3() },
  }
  const slope = Math.tan(camera.fov * Math.PI / 360)
  assert.ok(Stage3D.prototype.frameBillboard.call(stage, group, slope))
  camera.lookAt(stage.controls.target)
  camera.updateMatrixWorld()
  const feet = sprite.getWorldPosition(new Vector3())
  const up = new Vector3(0, 1, 0).transformDirection(camera.matrixWorld)
  const head = feet.clone().addScaledVector(up, 1.8)
  assert.ok(Math.abs((head.project(camera).y - feet.project(camera).y) * height / 2 - 180) < 1e-8)
  assert.ok(Math.abs((head.y + feet.y) / 2) < 1e-8)
})

/** The stories on the 2D stage; a 3D one needs a graphics card and loaded models, so the browser check opens it. */
const stories2D = () => stories().filter(({ story }) => !story.stage)

test('the catalogue runner uses the same 180 px atlas as the games', async t => {
  const { actorArt } = await import('/core/actor/reinforcementArt.js')
  const { default: PartisanSprite } = await import('/core/actor/soldiers/PartisanSprite.js')
  const { story } = stories().find(({ story }) => story.id === 'partizanski-strelac-trk')
  const stage = new Stage2D({ pxPerMeter: story.pxPerMeter, previewPixelsPerMeter: 100 })
  stage.clear = () => {}
  t.after(() => stage.end())
  const block = story.create(stage, story.way)
  const view = stage.children.find(child => child.body === block)
  const { art } = view.sheet
  const normal = new PartisanSprite(block, { projection: stage.projection })
  assert.match(art.src, /partisan-runner-sprites\.webp$/)
  assert.equal(art.bounds[3] - art.bounds[1], 180)
  assert.equal(art, normal.sheet.art)
  assert.equal(normal.sheet.art, actorArt['partisan-runner'])
})

/** A story on a stage that lives its frames one by one, drawing nothing: happy-dom has no canvas. */
function staged(t, story, look = story.looks?.[0]) {
  const stage = new Stage2D({ pxPerMeter: story.pxPerMeter })
  stage.clear = stage.draw = () => {}
  t.after(() => stage.end())
  const block = story.create(stage, story.way, look?.value)
  stage.session.start()
  /** Lives `seconds`, or less once `until()` holds, and gives whether it did. */
  const live = (seconds, until = () => false) => {
    for (let i = 0; i < seconds * 30 && !until(); i++) stage.loop(1 / 30, 0)
    return until()
  }
  return { stage, block, live }
}

test('the side-view Chetniks start an attack, resume the selected motion and stay down after falling', async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const { groupOf } = await import('/catalog/catalog.js')
  const kind = kinds.find(({ id }) => id === 'vojnici')
  assert.equal(soldiers.length, 3)
  for (const story of soldiers) {
    const listed = kind.stories.find(({ id }) => id === story.id)
    assert.equal(listed?.create, story.create)
    assert.equal(listed.view, 'side')
    assert.deepEqual(groupOf(kind, story), ['Vojnici', 'Četnici'])
    const { block, live } = staged(t, story)
    const [sheet, flash] = block.children
    const shots = t.mock.method(block.sounds[0], 'play', () => {})
    assert.deepEqual(block.states, story.id === 'cetnik-mitraljezac' ? ['idle', 'move', 'run', 'attack', 'hit', 'dead']
      : story.id === 'cetnik-jurisnik' ? ['idle', 'walk', 'run', 'attack', 'hit', 'dead']
        : ['idle', 'walk', 'attack', 'dead', 'hit'])
    const boxes = []
    Object.defineProperty(sheet.image, 'naturalWidth', { value: 1 })
    block.render({
      save() {}, translate() {}, scale() {}, restore() {},
      drawImage(...args) {
        boxes.push(args)
      },
    })
    assert.equal(boxes[0][8] * sheet.art.standingPixels / sheet.art.height, 72)

    const walkState = story.id === 'cetnik-mitraljezac' ? 'move' : 'walk'
    block.setState(walkState)
    block.setState('attack')
    assert.ok(live(1, () => flash.visible))
    assert.equal(shots.mock.callCount(), 1)
    assert.ok(live(2, () => block.state === walkState))
    const expectedRecordings = story.id === 'cetnik-mitraljezac' ? 3 : 1
    assert.equal(shots.mock.callCount(), expectedRecordings)
    block.setState('attack')
    block.setState('dead')
    live(2)
    assert.deepEqual(sheet.sample(block.state, block.stateTime), { row: 3, frame: 3 })
    assert.equal(shots.mock.callCount(), expectedRecordings)
    block.setState('idle')
    assert.equal(block.state, 'dead')
    assert.equal(staged(t, story).block.state, 'idle')
  }
})

test('the front Chetnik catalogue address uses the Neretva view while the side rifleman stays separate', async t => {
  const { findStory } = await import('/catalog/catalog.js')
  const { default: TrenchSoldierSprite } = await import('/core/actor/soldiers/TrenchSoldierSprite.js')
  const front = findStory(kinds, 'vojnici/cetnik-strelac').story
  const side = findStory(kinds, 'vojnici/cetnik-strelac-bocno').story
  assert.equal(findStory(kinds, 'vojnici/cetnik-u-rovu').story, front)
  assert.notEqual(front, side)
  const { stage, block } = staged(t, front)
  const view = stage.children.find(child => child.body === block)
  assert.ok(view instanceof TrenchSoldierSprite)
  assert.equal(view.faction, 'cetnici')
  assert.ok(view.image.src.endsWith('/game-ready/vojnici/cetnik-strelac-spreda-sprites.webp'))
  const sideActor = staged(t, side).block
  assert.equal(sideActor.children[0].art.src, 'game-ready/vojnici/cetnik-strelac-bocno.webp')
})

for (const id of ['cetnik-strelac-bocno', 'cetnik-jurisnik', 'cetnik-mitraljezac']) test(`${id} recovers from a separate hit without firing and death interrupts recovery`, async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const story = soldiers.find(story => story.id === id)
  const { block, live } = staged(t, story)
  const [sheet, flash] = block.children
  const shots = t.mock.method(block.sounds[0], 'play', () => {})
  const walkState = id === 'cetnik-mitraljezac' ? 'move' : 'walk'
  for (const motion of ['idle', walkState]) {
    block.setState(motion)
    block.setState('hit')
    assert.deepEqual(sheet.sample('hit', 0), { row: 4, frame: 0 })
    live(.2)
    assert.equal(block.state, 'hit')
    assert.equal(flash.visible, false)
    assert.ok(live(.3, () => block.state === motion))
  }
  block.setState('attack')
  block.setState('hit')
  assert.ok(live(.5, () => block.state === walkState))
  assert.equal(shots.mock.callCount(), 0)
  block.setState('hit')
  block.setState('attack')
  assert.ok(live(2.3, () => block.state === walkState))
  block.setState('hit')
  block.setState('dead')
  live(2)
  assert.equal(block.state, 'dead')
  assert.deepEqual(sheet.sample('dead', block.stateTime), { row: 3, frame: 3 })
})

test('the unified rifleman shares walking and running across both views and keeps his combat actions', async t => {
  const { findStory } = await import('/catalog/catalog.js')
  const { jurisnikViews } = await import('/core/actor/soldiers/cetnikArt.js')
  const front = findStory(kinds, 'vojnici/cetnik-jurisnik/spreda')
  const side = findStory(kinds, 'vojnici/cetnik-jurisnik/bocno')
  assert.equal(front.story, side.story)
  assert.equal(front.story.name, 'Jurišnik')
  assert.equal(findStory(kinds, 'vojnici/cetnik-jurisnik-spreda').look, front.look)
  assert.equal(front.story.artViews.front, jurisnikViews.front)
  assert.equal(front.story.artViews.side, jurisnikViews.side)
  const entries = kinds.find(({ id }) => id === 'vojnici').stories
  assert.equal(entries.filter(story => story.id.startsWith('cetnik-jurisnik')).length, 1)
  for (const selected of [front, side]) {
    const { block, stage, live } = staged(t, selected.story, selected.look)
    const [sheet] = block.children
    assert.equal(sheet.art, jurisnikViews[selected.look.value])
    Object.defineProperty(sheet.image, 'naturalWidth', { value: 1, configurable: true })
    let drawnHeight
    block.render({ save() {}, translate() {}, scale() {}, restore() {},
      drawImage(...args) {
        drawnHeight = args[8]
      } })
    assert.ok(Math.abs(drawnHeight * sheet.art.standingPixels / sheet.art.height - 1.8 * stage.projection.pxPerMeter) < 1e-8)
    for (const [motion, expected] of [['walk', jurisnikViews.front], ['run', jurisnikViews.side]]) {
      block.setState(motion)
      const movingSheet = block.children.find(child => child.art === expected)
      Object.defineProperty(movingSheet.image, 'naturalWidth', { value: 1, configurable: true })
      let source
      block.render({ save() {}, translate() {}, scale() {}, restore() {},
        drawImage(image) {
          source = image
        } })
      assert.equal(source, movingSheet.image)
      assert.equal(expected.clips[motion].loop, true)
      block.setState('attack')
      assert.ok(live(.6, () => block.state === motion))
      block.setState('hit')
      assert.ok(live(.6, () => block.state === motion))
    }
  }
  const { block, live } = staged(t, front.story, front.look)
  const [sheet, flash] = block.children
  assert.deepEqual(block.states, ['idle', 'walk', 'run', 'attack', 'hit', 'dead'])
  const shots = t.mock.method(block.sounds[0], 'play', () => {})
  block.setState('walk')
  assert.deepEqual(sheet.sample('walk', .2), { row: 1, frame: 1 })
  block.setState('attack')
  assert.ok(live(.3, () => flash.visible))
  assert.equal(shots.mock.callCount(), 1)
  assert.ok(live(.5, () => block.state === 'walk'))
  block.setState('hit')
  assert.equal(flash.visible, false)
  assert.ok(live(.5, () => block.state === 'walk'))
  block.setState('dead')
  live(2)
  assert.deepEqual(sheet.sample('dead', block.stateTime), { row: 4, frame: 3 })
  block.setState('idle')
  assert.equal(block.state, 'dead')
})

test('the Chetnik machine gunner sustains a burst with repeated flashes and cuts it short when he falls', async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const story = soldiers.find(({ id }) => id === 'cetnik-mitraljezac')
  const { block, live } = staged(t, story)
  const [, flash] = block.children
  const flashes = t.mock.method(flash, 'start')
  const shots = t.mock.method(block.sounds[0], 'play', () => {})
  const stop = t.mock.method(block.sounds[0], 'stop')
  block.setState('attack')
  live(1.5)
  assert.equal(block.state, 'attack')
  assert.ok(flashes.mock.callCount() > 10)
  assert.ok(live(1, () => block.state === 'idle'))
  assert.equal(flashes.mock.callCount(), 15)
  assert.equal(shots.mock.callCount(), 3)
  assert.equal(stop.mock.callCount(), 0)

  block.setState('attack')
  assert.ok(live(.5, () => flash.visible))
  block.setState('dead')
  assert.equal(flash.visible, false)
  assert.equal(stop.mock.callCount(), 1)
  live(2)
  assert.equal(flashes.mock.callCount(), 16)
  assert.equal(shots.mock.callCount(), 4)
})

test('a hit interrupts the Chetnik machine gun burst, hides the flash and resumes his previous walk', async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const { block, live } = staged(t, soldiers.find(story => story.id === 'cetnik-mitraljezac'))
  const [, flash] = block.children
  const shots = t.mock.method(block.sounds[0], 'play', () => {})
  const stop = t.mock.method(block.sounds[0], 'stop')
  const flashes = t.mock.method(flash, 'start')
  block.setState('move')
  block.setState('attack')
  assert.ok(live(.8, () => flash.visible))
  assert.ok(shots.mock.callCount() > 0)
  const reports = shots.mock.callCount(), sparks = flashes.mock.callCount()
  block.setState('hit')
  assert.equal(flash.visible, false)
  assert.equal(stop.mock.callCount(), 1)
  assert.ok(live(.6, () => block.state === 'move'))
  live(.5)
  assert.equal(shots.mock.callCount(), reports)
  assert.equal(flashes.mock.callCount(), sparks)
})

test('the complete Chetnik machine gunner shares both movements and his sustained burst in both views', async t => {
  const { findStory, groupOf } = await import('/catalog/catalog.js')
  const { mitraljezacViews, mitraljezacMovement } = await import('/core/actor/soldiers/cetnikArt.js')
  const side = findStory(kinds, 'vojnici/cetnik-mitraljezac/bocno')
  const front = findStory(kinds, 'vojnici/cetnik-mitraljezac/spreda')
  assert.equal(side.story, front.story)
  assert.equal(findStory(kinds, 'vojnici/cetnik-mitraljezac-spreda').look, front.look)
  assert.deepEqual(groupOf(front.kind, front.story), ['Vojnici', 'Četnici'])
  assert.equal(front.kind.stories.filter(story => story.id === 'cetnik-mitraljezac').length, 1)
  for (const selected of [side, front]) {
    const { block, stage, live } = staged(t, selected.story, selected.look)
    const [sheet, flash] = block.children
    assert.equal(sheet.art, mitraljezacViews[selected.look.value])
    assert.deepEqual(block.states, ['idle', 'move', 'run', 'attack', 'hit', 'dead'])
    for (const child of block.children)
      if (child.art) Object.defineProperty(child.image, 'naturalWidth', { value: 1 })
    for (const motion of ['move', 'run']) {
      block.setState(motion)
      let source, drawnHeight
      block.render({ save() {}, restore() {}, translate() {}, scale() {},
        drawImage(image, ...rect) {
          source = image
          drawnHeight = rect[7]
        } })
      const active = block.children.find(child => child.art === mitraljezacMovement[motion].art)
      assert.equal(source, active.image)
      assert.ok(Math.abs(drawnHeight * active.art.standingPixels / active.art.height - 1.8 * stage.projection.pxPerMeter) < 1e-8)
    }
    const shots = t.mock.method(block.sounds[0], 'play', () => {})
    const stop = t.mock.method(block.sounds[0], 'stop')
    const flashes = t.mock.method(flash, 'start')
    block.setState('attack')
    live(1.5)
    assert.equal(block.state, 'attack')
    assert.ok(live(.6, () => block.state === 'run'))
    assert.equal(flashes.mock.callCount(), 15)
    assert.equal(shots.mock.callCount(), 3)
    block.setState('attack')
    assert.ok(live(.5, () => flash.visible))
    block.setState('hit')
    assert.equal(flash.visible, false)
    assert.equal(stop.mock.callCount(), 1)
    assert.ok(live(.5, () => block.state === 'run'))
    block.setState('dead')
    live(2)
    assert.deepEqual(sheet.sample('dead', block.stateTime), { row: selected.look.value === 'front' ? 4 : 3, frame: 3 })
    block.setState('idle')
    assert.equal(block.state, 'dead')
  }
})

test('the Italian rifleman shares the partisan scale and shoots, flinches and falls in the catalogue', async t => {
  const { soldiers } = await import('/catalog/stories/ustanak.js')
  const { stage, block, live } = staged(t, soldiers.find(({ id }) => id === 'italijanski-strelac'))
  const view = stage.children.find(child => child.body === block)
  const partisan = staged(t, soldiers.find(({ id }) => id === 'partizanski-strelac')).block
  assert.deepEqual(block.size, partisan.size)
  assert.deepEqual(block.states, ['idle', 'move', 'attack', 'standUp', 'kneel', 'dead'])
  for (const image of [view.image, view.hitReaction.image, view.flashArt.image])
    Object.defineProperties(image, { naturalWidth: { value: 1792 }, naturalHeight: { value: 1632 } })
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    drawImage(image, ...rect) {
      draws.push({ image, rect })
    } }
  view.render(ctx)
  assert.deepEqual(draws.at(-1).rect.slice(0, 4), [4, 4, 440, 400])
  block.setState('attack')
  assert.ok(live(3.2, () => block.shotsFired === 1))
  view.render(ctx)
  assert.equal(draws.at(-2).rect[1], 412)
  assert.equal(draws.at(-1).image, view.flashArt.image)
  block.takeHit(10)
  live(.04)
  view.render(ctx)
  assert.equal(draws.at(-1).rect[1], 820)
  block.setState('dead')
  live(1)
  view.render(ctx)
  assert.deepEqual(draws.at(-1).rect.slice(0, 4), [1348, 1228, 440, 400])
  assert.equal(block.shotsFired, 1)
})

test('the Italian rifleman has one identity with front and side combat art and the same eight-step walk', async t => {
  const { findStory, groupOf } = await import('/catalog/catalog.js')
  const { italianRiflemanViews } = await import('/core/actor/ustanakArt.js')
  const side = findStory(kinds, 'vojnici/italijanski-strelac/bocno')
  const front = findStory(kinds, 'vojnici/italijanski-strelac/spreda')
  assert.equal(side.story, front.story)
  assert.equal(side.story.lookLabel, 'Pogled')
  assert.deepEqual(groupOf(front.kind, front.story), ['Vojnici', 'Italijani'])
  assert.equal(front.kind.stories.filter(story => story.id === 'italijanski-strelac').length, 1)
  for (const selected of [side, front]) {
    const { stage, block, live } = staged(t, selected.story, selected.look)
    const view = stage.children.find(child => child.body === block)
    assert.equal(view.art, italianRiflemanViews[selected.look.value])
    assert.equal(view.hitReaction.art.src, view.art.src)
    assert.equal(view.walkArt.art.src, 'game-ready/vojnici/italijanski-strelac-hod.webp')
    for (const image of [view.image, view.hitReaction.image, view.flashArt.image])
      Object.defineProperties(image, { naturalWidth: { value: 1792 }, naturalHeight: { value: 1632 } })
    Object.defineProperties(view.walkArt.image, { naturalWidth: { value: 3584 }, naturalHeight: { value: 816 } })
    const draws = []
    const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
      drawImage(image, ...rect) {
        draws.push({ image, rect })
      } }
    block.setState('attack')
    assert.ok(live(3.2, () => block.shotsFired === 1))
    view.render(ctx)
    assert.equal(draws.at(-2).image, view.image)
    assert.equal(draws.at(-1).image, view.flashArt.image)
    block.takeHit(10)
    live(.04)
    view.render(ctx)
    assert.equal(draws.at(-1).image, view.hitReaction.image)
    assert.equal(draws.at(-1).rect[1], 820)
    block.setState('move')
    assert.ok(live(1, () => block.state === 'move'))
    view.render(ctx)
    assert.equal(draws.at(-1).image, view.walkArt.image)
    block.setState('dead')
    live(2)
    view.render(ctx)
    assert.equal(draws.at(-1).image, view.image)
    assert.deepEqual(draws.at(-1).rect.slice(0, 4), [1348, 1228, 440, 400])
  }
})

test('every story has its own address and names its game', () => {
  const addresses = stories().map(({ kind, story }) => `${kind.id}/${story.id}`)
  assert.equal(new Set(addresses).size, addresses.length)
  for (const { story } of stories()) assert.ok(story.name && story.game, story.id)
})

test('every story puts its block on the stage in each of its looks, which lives and ends without error', t => {
  for (const { story } of stories2D()) for (const look of story.looks ?? [undefined]) {
    const { stage, block, live } = staged(t, story, look)
    assert.ok(stage.children.includes(block), story.id)
    for (const state of block.states ?? []) {
      block.setState(state)
      live(.5)
    }
  }
})

test('every 3D character story with a description has a body that lives each of its states without a page', async() => {
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const described = stories().filter(({ story }) => story.block.description)
  assert.ok(described.length > 0)
  for (const { story } of described) {
    const { animDict = {}, body: settings } = story.block.description
    const actions = Object.fromEntries(['attack', 'attack2', 'special', 'jump', 'hit'].filter(name => animDict[name]).map(name => [name, .5]))
    const body = new Character({ actions, ...settings })
    for (const state of body.states) {
      body.setState(state)
      for (let i = 0; i < 15; i++) body.update(1 / 30)
      assert.ok(Number.isFinite(body.x + body.y + body.z), story.id)
    }
  }
})

/** Whether a block has let off a round: its count of shots, a pool of bullets or shells, its one flak shell or its one bomb. */
const fired = block => block.shotsFired > 0 || (block.bullets ?? block.granate ?? block.projectiles)?.projectiles.length > 0 ||
  block.shell?.visible || block.bomb?.visible

test('every block fires each shot it lists, where it aims', t => {
  for (const { story } of stories2D()) {
    const { block } = staged(t, story)
    for (const name of Object.keys(block.shots ?? {})) {
      const { block: shooter, live } = staged(t, story)
      const shot = shooter.shots[name]
      shooter.aimAt({ x: shooter.x + shooter.forward * shot.x, y: shooter.y + shot.y, z: (shooter.z ?? 0) + (shot.z ?? 0) })
      if (!shot.automatic) shooter.setState('attack')
      // a first shot waits up to a whole reload, and the barrel turns first
      assert.ok(live(5, () => fired(shooter)), `${story.id} ${name}`)
    }
  }
})

