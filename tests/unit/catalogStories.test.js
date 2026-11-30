import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

let Stage2D, kinds, addressByIds

before(async() => {
  createPageElements()
  ;({ addressByIds } = await import('./helpers/catalogAddress.js'))
  ;({ default: Stage2D } = await import('/catalog/Stage2D.js'))
  ;({ default: kinds } = await import('/catalog/stories/index.js'))
  ;({ addressByIds } = await import('./helpers/catalogAddress.js'))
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
    '/core/actor/soldiers/MortarCrewSprite.js', '/core/actor/soldiers/grenadierArt.js',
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
  const { story } = stories().find(({ story }) => story.id === 'partizanski-strelac-trk')
  const stage = new Stage2D({ pxPerMeter: story.pxPerMeter, previewPixelsPerMeter: 100 })
  stage.clear = () => {}
  t.after(() => stage.end())
  const block = story.create(stage, story.way)
  const view = stage.children.find(child => child.body === block)
  const { art } = view
  assert.equal(art, actorArt['partisan-runner'])
  assert.match(art.src, /partisan-runner-sprites\.webp$/)
  assert.equal(art.bounds[3] - art.bounds[1], 180)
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

test('the Chetniks are real side and front soldiers drawn by the shared views, both views one story', async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const { findStory, groupOf } = await import('/catalog/catalog.js')
  const { default: SideSoldierSprite } = await import('/core/actor/soldiers/SideSoldierSprite.js')
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const kind = kinds.find(({ id }) => id === 'vojnici')
  assert.equal(soldiers.length, 5)
  for (const story of soldiers) {
    assert.deepEqual(groupOf(kind, story), ['Vojnici', 'Četnici'])
    const { block, stage } = staged(t, story, story.looks.find(look => look.value === 'side'))
    const view = stage.children.find(child => child.body === block)
    assert.ok(view instanceof SideSoldierSprite)
    assert.equal(view.art, story.artViews.side)
    assert.ok(Math.abs(view.scale * view.art.standingPixels - 1.8 * stage.projection.pxPerMeter) < 1e-8)
  }
  for (const id of ['cetnik-jurisnik', 'cetnik-mitraljezac']) {
    const front = findStory(kinds, addressByIds(kinds, `vojnici/${id}/spreda`))
    assert.equal(front.story, findStory(kinds, addressByIds(kinds, `vojnici/${id}/bocno`)).story)
    const { block, stage } = staged(t, front.story, front.look)
    const view = stage.children.find(child => child.body === block)
    assert.ok(view instanceof FrontSoldierSprite)
    assert.equal(view.art, front.story.artViews.front)
  }
})

for (const [id, uniform] of [['kerovic', false], ['kerovic-uniforma', true]])
  test(`${id} keeps his pace and weapon in both views of his separate entry`, async t => {
    const { soldiers } = await import('/catalog/stories/cetnici.js')
    const { findStory } = await import('/catalog/catalog.js')
    const story = soldiers.find(story => story.id === id)
    assert.equal(story.looks.length, 2)
    const prefix = uniform ? 'kerovic-uniform-mg' : 'kerovic'
    assert.equal(story.artViews.side.src, `game-ready/vojnici/${prefix}-side.webp`)
    assert.equal(story.artViews.front.src, `game-ready/vojnici/${prefix}-front.webp`)
    for (const look of story.looks) {
      const selected = findStory(kinds, addressByIds(kinds, `vojnici/${id}/${look.id}`))
      assert.equal(selected.story.id, id)
      assert.equal(selected.look.value, look.value)
      const { block, stage, live } = staged(t, story, look)
      const view = stage.children.find(child => child.body === block)
      assert.equal(view.art.src, story.artViews[look.value].src)
      assert.equal(view.art.uniform.name.includes('košulja'), uniform)
      block.act('walk')
      live(.2)
      assert.equal(view.animation.name, 'walk')
      block.act('run')
      live(.2)
      assert.equal(view.animation.name, 'run')
      const before = block.x
      live(.1)
      assert.ok(Math.abs(block.x - before) > .3)
      block.takeHit(.1)
      live(.05)
      assert.equal(view.animation.name, 'hit')
      live(.5)
      assert.equal(view.animation.name, 'run')
      block.setState('attack')
      live(.1)
      assert.ok(block.shotsFired > 0)
      assert.equal(view.art.firearm, uniform ? 'zb26' : 'luger')
      const shots = block.shotsFired
      live(1)
      if (uniform) assert.ok(block.shotsFired - shots >= 7)
      assert.equal(Boolean(block.bullets), look.value === 'side')
      if (look.value === 'front') assert.equal(stage.children.some(child => child.body?.constructor.name === 'Bullet'), false)
      block.setState('dead')
      live(2)
      assert.equal(view.animation.name, 'dead')
      block.act('run')
      assert.equal(block.state, 'dead')
    }
  })

test('the Chetnik machine gunner fires a stream of bullets, one recording for every five rounds', async t => {
  const { soldiers } = await import('/catalog/stories/cetnici.js')
  const { block, stage, live } = staged(t, soldiers.find(({ id }) => id === 'cetnik-mitraljezac'))
  const view = stage.children.find(child => child.body === block)
  const shots = t.mock.method(view.shotSound, 'play', () => {})
  block.setState('attack')
  live(1.1)
  assert.ok(block.shotsFired >= 7)
  assert.equal(shots.mock.callCount(), Math.ceil(block.shotsFired / 5))
})

test('the Chetnik rifleman joins both existing views and keeps their renderers', async t => {
  const { findStory } = await import('/catalog/catalog.js')
  const { default: FrontSoldierSprite } = await import('/core/actor/soldiers/FrontSoldierSprite.js')
  const front = findStory(kinds, '2d/vojnici/cetnici/strelac-sajkaca')
  const side = findStory(kinds, '2d/vojnici/cetnici/strelac-sajkaca/bocno')
  assert.equal(front.story, side.story)
  assert.equal(front.look.value, 'front')
  assert.equal(side.look.value, 'side')
  assert.equal(kinds.find(kind => kind.id === 'vojnici').stories.filter(story => story.id === 'cetnik-strelac').length, 1)
  assert.equal(kinds.find(kind => kind.id === 'vojnici').stories.some(story => story.id === 'cetnik-strelac-bocno'), false)
  const { stage, block } = staged(t, front.story, front.look)
  const view = stage.children.find(child => child.body === block)
  assert.ok(view instanceof FrontSoldierSprite)
  assert.ok(view.image.src.endsWith('/game-ready/vojnici/cetnik-strelac-spreda-outline.webp'))
  assert.equal(block.y - block.size.height / 2, 0)
  assert.equal(view.y + view.height / 2, stage.groundY)
  const sideStage = staged(t, side.story, side.look)
  const sideView = sideStage.stage.children.find(child => child.body === sideStage.block)
  assert.equal(sideView.art.src, 'game-ready/vojnici/cetnik-strelac-bocno-matched.webp')
  assert.equal(sideView.sheetOf('walk').art.src, view.art.src)
  assert.equal(sideView.sheetOf('walk').art.clips.walk, view.art.clips.walkRight)
  const { muzzle } = sideView.art.clips.attack
  assert.ok(Math.abs(sideStage.block.muzzle.x - sideStage.block.x - (muzzle.x - sideView.art.anchor.x) / 100) < 1e-8)
  assert.ok(Math.abs(sideStage.block.muzzle.y - (sideView.art.anchor.y - muzzle.y) / 100) < 1e-8)
})

test('the Italian rifleman shares the partisan scale and shoots, flinches and falls in the catalogue', async t => {
  const { soldiers } = await import('/catalog/stories/ustanak.js')
  const { stage, block, live } = staged(t, soldiers.find(({ id }) => id === 'italijanski-strelac'))
  const view = stage.children.find(child => child.body === block)
  const partisan = staged(t, soldiers.find(({ id }) => id === 'partizanski-strelac')).block
  assert.deepEqual(block.size, partisan.size)
  assert.deepEqual(block.states, ['idle', 'move', 'attack', 'standUp', 'kneel', 'dead'])
  Object.defineProperties(view.sheets[0].image, { naturalWidth: { value: 1792 }, naturalHeight: { value: 1632 } })
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    drawImage(image, ...rect) {
      draws.push({ image, rect })
    } }
  view.render(ctx)
  assert.deepEqual(draws.at(-1).rect.slice(0, 4), [4, 4, 440, 400])
  block.setState('attack')
  assert.ok(live(4.2, () => block.shotsFired === 1))
  view.render(ctx)
  assert.equal(draws.at(-1).rect[1], 412)
  assert.equal(view.flash.visible, true)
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
  const side = findStory(kinds, '2d/vojnici/italijani/pesadijski-strelac/bocno')
  const front = findStory(kinds, '2d/vojnici/italijani/pesadijski-strelac/spreda')
  assert.equal(side.story, front.story)
  assert.equal(side.story.lookLabel, 'Pogled')
  assert.deepEqual(groupOf(front.kind, front.story), ['Vojnici', 'Italijani'])
  assert.equal(front.kind.stories.filter(story => story.id === 'italijanski-strelac').length, 1)
  for (const selected of [side, front]) {
    const { stage, block, live } = staged(t, selected.story, selected.look)
    const view = stage.children.find(child => child.body === block)
    assert.equal(view.art, italianRiflemanViews[selected.look.value])
    const [combat, walking] = view.sheets
    assert.equal(combat.art.src, view.art.src)
    assert.equal(walking.art.src, 'game-ready/vojnici/italijanski-strelac-hod.webp')
    Object.defineProperties(combat.image, { naturalWidth: { value: 1792 }, naturalHeight: { value: 1632 } })
    Object.defineProperties(walking.image, { naturalWidth: { value: 3584 }, naturalHeight: { value: 816 } })
    const draws = []
    const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
      drawImage(image, ...rect) {
        draws.push({ image, rect })
      } }
    block.setState('attack')
    assert.ok(live(4.2, () => block.shotsFired === 1))
    view.render(ctx)
    assert.equal(draws.at(-1).image, combat.image)
    assert.equal(view.flash.visible, true)
    block.takeHit(10)
    live(.04)
    view.render(ctx)
    assert.equal(draws.at(-1).image, combat.image)
    assert.equal(draws.at(-1).rect[1], 820)
    block.setState('move')
    assert.ok(live(1, () => block.state === 'move'))
    view.render(ctx)
    assert.equal(draws.at(-1).image, walking.image)
    block.setState('dead')
    live(2)
    view.render(ctx)
    assert.equal(draws.at(-1).image, combat.image)
    assert.deepEqual(draws.at(-1).rect.slice(0, 4), [1348, 1228, 440, 400])
  }
})

test('every story has its own address and a name', async() => {
  const { addressOf } = await import('/catalog/catalog.js')
  const addresses = stories().map(({ kind, story }) => addressOf(kind, story))
  assert.equal(new Set(addresses).size, addresses.length)
  for (const { story } of stories()) assert.ok(story.name, story.id)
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
    const actions = Object.fromEntries(['attack', 'attack2', 'special', 'throw', 'jump', 'hit'].filter(name => animDict[name]).map(name => [name, .5]))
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

for (const [id, file, viewsName, originalView = 'front'] of [
  ['nemac-u-rovu', '/core/actor/soldiers/frontStandingArt.js', 'germanTrenchViews'],
  ['otpisani-strazar', '/core/actor/soldiers/frontEnemyArt.js', 'sentryViews'],
  ['otpisani-automatar', '/core/actor/soldiers/frontEnemyArt.js', 'submachineViews'],
  ['otpisani-mitraljezac', '/core/actor/soldiers/frontEnemyArt.js', 'coveredGunnerViews'],
  ['advance-mitraljezac', '/core/actor/advanceArt.js', 'advanceGunnerViews', 'side'],
  ['advance-strelac-ranac', '/core/actor/advanceArt.js', 'advanceBackpackViews', 'side'],
]) test(`${id} switches combat view in one entry and retains his shared gait and final fall`, async t => {
  const { findStory, groupOf } = await import('/catalog/catalog.js')
  const { [viewsName]: artViews } = await import(file)
  const front = findStory(kinds, addressByIds(kinds, `vojnici/${id}/spreda`))
  const side = findStory(kinds, addressByIds(kinds, `vojnici/${id}/bocno`))
  assert.equal(front.story, side.story)
  assert.equal(findStory(kinds, addressByIds(kinds, `vojnici/${id}`)).look.value, originalView, 'he opens in his original view')
  assert.deepEqual(groupOf(front.kind, front.story), ['Vojnici', 'Nemci'])
  assert.equal(artViews.side.parts[0], artViews.front.parts[0], 'walking pixels are shared')
  for (const selected of [side, front]) {
    const { stage, block, live } = staged(t, selected.story, selected.look)
    const view = stage.children.find(child => child.body === block)
    const [combat, walking] = view.sheets
    assert.equal(view.art, artViews[selected.look.value])
    const height = sheet => view.scaleOf(sheet.art) * (sheet.art.bounds[3] - sheet.art.bounds[1])
    assert.ok(Math.abs(height(combat) - height(walking)) < 1e-9, 'different native pixel sizes retain the same physical height')
    assert.deepEqual(view.anchorAt(combat.art), view.anchorAt(walking.art), 'feet remain on the same anchor')
    for (const sheet of [combat, walking]) Object.defineProperty(sheet.image, 'naturalWidth', { value: 1184 })
    const draws = []
    const ctx = { save() {}, restore() {}, translate() {}, scale() {},
      drawImage(image, ...rect) {
        draws.push({ image, rect })
      } }
    block.setState('attack')
    assert.ok(live(4, () => block.shotsFired === 1), 'the rifle actually fires')
    view.render(ctx)
    assert.equal(draws.at(-1).image, combat.image)
    assert.equal(view.flash.visible, true)
    block.takeHit(10)
    live(.04)
    assert.equal(view.animation.name, 'hit')
    live(.4)
    block.setState('move')
    live(.6)
    view.render(ctx)
    assert.equal(draws.at(-1).image, walking.image)
    block.setState('dead')
    live(2)
    view.render(ctx)
    assert.equal(draws.at(-1).image, combat.image)
    assert.equal(combat.sample('dead', block.stateTime).frame, 3)
    const final = draws.at(-1).rect
    live(1)
    view.render(ctx)
    assert.deepEqual(draws.at(-1).rect, final, 'the final body remains still')
  }
})

for (const id of ['otpisani-automatar', 'otpisani-mitraljezac']) test(`${id} sustains the catalogue burst in either view and then stops`, async t => {
  const { findStory } = await import('/catalog/catalog.js')
  for (const choice of ['spreda', 'bocno']) {
    const { story, look } = findStory(kinds, addressByIds(kinds, `vojnici/${id}/${choice}`))
    const { block, stage, live } = staged(t, story, look)
    const view = stage.children.find(child => child.body === block)
    const sound = t.mock.method(view.shotSound, 'play', () => {})
    block.setState('attack')
    live(.2)
    const first = block.shotsFired
    assert.ok(first > 0)
    live(1.2)
    assert.equal(block.state, 'attack', 'the burst continues well after its first flash')
    assert.ok(block.shotsFired >= first + Math.floor(1.2 / block.kind.weapon.interval) - 2, 'shots at about its rate')
    assert.ok(view.sinceShot < block.kind.weapon.interval + .04, 'still firing at its rate')
    live(1)
    assert.equal(block.state, 'idle')
    assert.equal(view.flash.visible, false)
    const shots = block.shotsFired
    live(.5)
    assert.equal(block.shotsFired, shots, 'lowering the gun ends the actual shooting')
    assert.equal(sound.mock.callCount(), Math.ceil(shots / 5), 'one recording accompanies five rounds')
  }
})

test('the covered gunner remains low in both views instead of stretching the kneel to standing height', async t => {
  const { findStory } = await import('/catalog/catalog.js')
  for (const choice of ['spreda', 'bocno']) {
    const { story, look } = findStory(kinds, `2d/vojnici/nemci/lovacki-mitraljezac-oprtac/${choice}`)
    const { stage, block } = staged(t, story, look)
    const view = stage.children.find(child => child.body === block)
    assert.equal(view.art.standingPixels, 285)
    const kneelingHeight = view.scale * view.art.targetPixels.idle
    const standingHeight = stage.projection.length(1.8)
    assert.ok(Math.abs(kneelingHeight - standingHeight * 200 / 285) < 1e-9)
    assert.ok(kneelingHeight < standingHeight * .75)
  }
})
