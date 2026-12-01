import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { loadAtlas } from './helpers/atlas.js'

before(() => createPageElements())

test('the Italian aircraft load the 2× redraws at their original sizes in Ustanak, and the catalog fighters draw the same pictures', async t => {
  const { default: Ustanak } = await import('/scenes/ustanak/Main.js')
  const { aircraft } = await import('/catalog/stories/ustanak.js')
  const { default: Stage2D } = await import('/catalog/Stage2D.js')
  const scene = new Ustanak()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const originals = [[272, 120, .85, -240], [458, 131, .66, -320]]
  for (const [i, story] of aircraft.entries()) {
    const [width, height, scale, speed] = originals[i]
    const plane = scene.children.find(view => view.image?.src.endsWith(`/${story.id}.webp`))
    assert.ok(plane, story.id)
    loadAtlas(plane, width * 2, height * 2)
    assert.deepEqual([plane.width, plane.height, plane.dx], [width * scale, height * scale, speed])

    const stage = new Stage2D({ pxPerMeter: story.pxPerMeter })
    stage.clear = stage.draw = () => {}
    t.after(() => stage.end())
    const fighter = story.create(stage, story.way)
    assert.equal(stage.children.find(view => view.body === fighter).image.src, plane.image.src)
  }
})

test('neretva aiming waits for game updates and its health cannot fall below zero', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const [{ body: soldier }] = scene.sveSvabe
  for (const rovovi of scene.ucestalost.keys()) scene.ucestalost.set(rovovi, 0)
  soldier.setState('aim')
  scene.update(2)
  assert.equal(soldier.state, 'aim')
  assert.equal(scene.energija, 100)
  scene.update(.51)
  assert.equal(soldier.state, 'attack')
  scene.update(soldier.shotInterval)
  assert.ok(scene.energija < 100, 'his round hits the defender')
  scene.health.damage(1000)
  assert.equal(scene.energija, 0)
})

test('neretva raises hidden soldiers now and then, the routed Chetniks half as often and only after a calm', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  t.mock.method(Math, 'random', () => .012)
  scene.update(.5)
  assert.ok(scene.daljiRovovi.every(({ body }) => body.state === 'idle'), 'the far row rises less often')
  assert.ok(scene.bliziRovovi.every(({ body }) => body.state === 'aim'))

  scene.manTrenches(scene.chetniks)
  scene.update(2.9)
  assert.ok(scene.sveSvabe.every(({ body }) => body.state === 'idle'), 'none rises in the calm after the crossing')
  scene.update(.5)
  assert.ok(scene.bliziRovovi.every(({ body }) => body.state === 'idle'), 'half as often as the Germans')
  Math.random.mock.mockImplementation(() => .007)
  scene.update(.5)
  assert.ok(scene.bliziRovovi.every(({ body }) => body.state === 'aim'))
})

test('neretva replaces a fallen defender only after his collapse and reuses his cover and view', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const { frontSoldier } = await import('/core/gameplay/bodies/soldiers/FrontSoldier.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  for (const row of scene.ucestalost.keys()) scene.ucestalost.set(row, 0)
  const [post] = scene.sveSvabe
  const { body, cover, view } = post
  body.setState('dead')
  body.update(frontSoldier.fallTime / 2)
  scene.podizi(0)
  assert.equal(post.body, body)
  body.update(frontSoldier.fallTime / 2)
  scene.podizi(0)
  assert.ok(body.dead && !scene.children.includes(body))
  assert.equal(post.body.state, 'idle')
  assert.equal(post.view.body, post.body)
  assert.deepEqual([post.body.x, post.body.y], [body.x, body.y])
  assert.ok(scene.children.indexOf(cover) > scene.children.indexOf(view))
})

test('in neretva only the Germans use trenches and the Chetniks rise from behind heaps of stones', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const images = () => new Set(scene.sveSvabe.map(({ cover }) => cover.image.src.split('/').at(-1)))
  assert.deepEqual([...images()], ['rov-prazan.webp'])
  scene.manTrenches(scene.chetniks)
  assert.deepEqual([...images()], ['gomila-kamenja.webp'])
})

test('neretva owns separate covers, keeps its shot window and replaces the whole formation together', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const original = [...scene.sveSvabe]
  const draws = []
  const ctx = { save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    drawImage(...args) {
      draws.push({ args, smooth: this.imageSmoothingEnabled })
    } }
  for (const { body, view, cover } of original) {
    loadAtlas(cover, 200, 300)
    assert.ok(cover.image.src.endsWith('/neretva/rov-prazan.webp'))
    assert.ok(scene.children.indexOf(cover) > scene.children.indexOf(view), 'cover is drawn in front of the figure')
    const { scale } = view
    assert.equal(view.y, cover.y - 24 * scale)
    assert.deepEqual([cover.width, cover.height], [100 * scale, 150 * scale])
    cover.render(ctx)
    assert.equal(draws.at(-1).smooth, false, 'far and near covers keep the pixel sampling')
    assert.equal(draws.at(-1).args[0], cover.image)
    body.setState('aim')
    scene.proveriPogotke([{ body, view, cover }], { x: cover.x + 45 * scale, y: cover.y })
    assert.equal(body.state, 'dead', 'the existing shot window is preserved')
  }
  scene.preostaloVreme = 59
  scene.bringChetniks()
  for (const { body, view, cover } of original)
    assert.ok(!scene.children.includes(body) && !scene.children.includes(view) && !scene.children.includes(cover))
  for (const { body, view, cover } of scene.sveSvabe)
    assert.ok(scene.children.includes(body) && scene.children.includes(view) && scene.children.includes(cover))
})

test('neretva: the Germans hold the trenches first, the partisans cross the river half way, then the Chetniks, and only the end wins', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const { germanTrenchArt, chetnikTrenchArt } = await import('/core/actor/soldiers/frontStandingArt.js')
  const factionOf = new Map([[germanTrenchArt, 'nemci'], [chetnikTrenchArt, 'cetnici']])
  const factions = () => new Set(scene.sveSvabe.map(({ view }) => factionOf.get(view.art)))
  t.mock.method(scene.ui, 'showMessage')
  assert.deepEqual([...factions()], ['nemci'])
  assert.ok(scene.background.image.src.endsWith('/neretva-1943-nemci.png'))
  // a bomb that bursts along the line far from the player only wounds him
  const impact = { x: scene.width * .1, y: scene.height * .85 }
  scene.airAttack.onBomb(scene.airAttack.projection.toWorld(impact))
  assert.deepEqual(scene.battlefield.impacts, [{ ...impact, at: 0 }])
  assert.ok(scene.energija < 100 && scene.energija > 0, 'the impact wounds the defender')
  scene.preostaloVreme = 60.5
  scene.update(1)
  assert.deepEqual([...factions()], [], 'the trenches stand empty while the partisans cross')
  assert.deepEqual(scene.battlefield.impacts, [], 'the shell marks stay on the former battlefield')
  assert.ok(scene.background.image.src.endsWith('/neretva-late-winter-1943-pixel.webp'))
  assert.equal(scene.ui.showMessage.mock.callCount(), 1)
  const held = scene.preostaloVreme
  for (let i = 0; i < 9; i++) scene.update(1)
  assert.equal(scene.preostaloVreme, held, 'the evacuation clock waits for the crossing')
  assert.deepEqual([...factions()], [])
  scene.update(1)
  assert.deepEqual([...factions()], ['cetnici'])
  assert.ok(scene.background.image.src.endsWith('/neretva-1943-cetnici.png'))
  assert.equal(scene.ui.showMessage.mock.calls[1].arguments[0], 'Chetniks are next')
  assert.ok(!scene.ui.outro, 'not won yet')
  scene.update(1)
  assert.equal(scene.ui.showMessage.mock.callCount(), 2, 'the river is crossed once')
  t.mock.method(scene, 'victory')
  scene.preostaloVreme = 0
  scene.update(.01)
  assert.equal(scene.victory.mock.callCount(), 1)
})

test('all remaining 2D scenes can initialize, pause, finish and be replaced without model loads', async t => {
  // The tank's async asset preparation and full replay flow are covered by tankLevelFlow.test.js.
  const names = ['bunker', 'camac', 'franjo-kluz', 'neretva', 'otpisani', 'ustanak']
  for (const name of names)
    await t.test(name, async() => {
      const { default: Scene } = await import(`/scenes/${name}/Main.js`)
      const scene = new Scene({})
      scene.init()
      scene.clear = () => {}
      scene.session.start()
      scene.session.update(.01)
      scene.update(.01, .01)
      scene.session.pause()
      const pausedAt = scene.session.clock.now
      scene.session.update(100)
      assert.equal(scene.session.clock.now, pausedAt)
      scene.session.resume()
      scene.session.finish()
      scene.end()
      assert.equal(scene.session.state, 'disposed')
      const replay = new Scene({})
      replay.init()
      replay.clear = () => {}
      assert.equal(replay.session.clock.now, 0)
      replay.end()
    })
})

test('neretva trenches lie in groups, not evenly, and a click on the lower half of a far trench still hits its soldier', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const gaps = scene.bliziRovovi.slice(1).map(({ cover }, i) => Math.round(cover.x - scene.bliziRovovi[i].cover.x))
  assert.ok(new Set(gaps).size > 1, `gaps ${gaps}`)
  for (const rovovi of scene.ucestalost.keys()) scene.ucestalost.set(rovovi, 0)
  const [post] = scene.daljiRovovi
  // the trench picture does not load here; its opening is the shot window
  for (const { cover } of scene.sveSvabe) Object.assign(cover, { width: 30, height: 20 })
  post.body.setState('aim')
  scene.session.ready()
  scene.session.start()
  // a click lands where the screen draws the trench, at the screen's scale
  const { viewport } = await import('/core/io/canvas2d.js')
  scene.handleClick({ target: scene.canvas, pageX: post.cover.x * viewport.scale, pageY: (post.cover.y + 8) * viewport.scale })
  assert.equal(post.body.state, 'dead')
})
