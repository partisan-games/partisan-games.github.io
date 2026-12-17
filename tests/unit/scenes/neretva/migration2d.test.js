import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'
import { loadAtlas } from '../../helpers/atlas.js'

before(() => createPageElements())

test('the Italian planes over Ustanak are the catalog fighters, with their bodies and pictures', async t => {
  const { default: Ustanak } = await import('/scenes/uprising/Main.js')
  const { aircraft } = await import('/catalog/stories/uprising.js')
  const { default: Stage2D } = await import('/catalog/Stage2D.js')
  const scene = new Ustanak()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  for (const [i, story] of aircraft.entries()) {
    const flyby = scene.flybys[i]
    flyby.pass()
    const stage = new Stage2D({ pxPerMeter: story.pxPerMeter })
    stage.clear = stage.draw = () => {}
    t.after(() => stage.end())
    const fighter = story.create(stage, story.way)
    assert.equal(flyby.view.image.src, stage.children.find(view => view.body === fighter).image.src, story.id)
    assert.deepEqual(flyby.plane.size, fighter.size)
  }
})

test('neretva aiming waits for game updates and its health cannot fall below zero', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  const [{ body: soldier, fighter }] = scene.sveSvabe
  for (const rovovi of scene.ucestalost.keys()) scene.ucestalost.set(rovovi, 0)
  fighter.raise()
  scene.update(fighter.aimTime - .1)
  assert.ok(soldier.aiming && soldier.state === 'idle')
  assert.equal(scene.energija, 100)
  scene.update(.11)
  assert.equal(soldier.state, 'attack')
  scene.update(soldier.kind.weapon.interval)
  assert.ok(scene.energija < 100, 'his round hits the defender')
  scene.health.damage(1000)
  assert.equal(scene.energija, 0)
})

test('neretva: a German rifleman ducks after two rounds, a gunner after a short burst that harms less', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  for (const rovovi of scene.ucestalost.keys()) scene.ucestalost.set(rovovi, 0)
  const fire = firearm => {
    const { fighter } = scene.bliziRovovi.find(({ art }) => art.firearm === firearm)
    const before = scene.energija
    fighter.raise()
    let time = 0
    for (; fighter.risen && time < 20; time += 1 / 30) scene.update(1 / 30)
    return { time, harm: before - scene.energija }
  }
  // each shows his muzzle flash as he fires
  for (const { body, view, fighter } of scene.bliziRovovi.slice(0, 2)) {
    const flash = t.mock.method(view.view.flash, 'start')
    fighter.raise()
    let time = 0
    for (; !body.shotsFired && time < 10; time += 1 / 30) scene.update(1 / 30)
    assert.equal(flash.mock.callCount(), 1, view.view.art.firearm)
    fighter.duck()
  }
  const rifle = fire('kar98k')
  const burst = fire('mp40')
  assert.ok(rifle.time < 20 && rifle.harm === 10, 'two rifle rounds, then he ducks')
  assert.ok(burst.time < rifle.time && burst.harm > 0 && burst.harm < rifle.harm, 'a short burst, then he ducks')
})

test('neretva raises hidden soldiers now and then, the routed Chetniks half as often and only after a calm', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  t.mock.method(Math, 'random', () => .012)
  scene.update(.5)
  assert.ok(scene.daljiRovovi.every(({ fighter }) => !fighter.risen), 'the far row rises less often')
  assert.ok(scene.bliziRovovi.every(({ body }) => body.aiming))

  scene.manTrenches(scene.chetniks)
  scene.update(2.9)
  assert.ok(scene.sveSvabe.every(({ fighter }) => !fighter.risen), 'none rises in the calm after the crossing')
  scene.update(.5)
  assert.ok(scene.bliziRovovi.every(({ fighter }) => !fighter.risen), 'half as often as the Germans')
  Math.random.mock.mockImplementation(() => .007)
  scene.update(.5)
  assert.ok(scene.bliziRovovi.every(({ body }) => body.aiming))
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
  assert.deepEqual([...images()], ['rov.webp'])
  scene.manTrenches(scene.chetniks)
  assert.deepEqual([...images()], ['kamenje.webp'])
})

test('Neretva mixes three prepared Chetniks in both rows, with real volleys and the same identity after replacement', async t => {
  const { default: Neretva } = await import('/scenes/neretva/Main.js')
  const { chetnikRiflemanViews, chetnikAssaultViews, chetnikGunnerViews } = await import('/core/actor/soldiers/cetnikArt.js')
  const { frontSoldier } = await import('/core/gameplay/bodies/soldiers/FrontSoldier.js')
  const expected = [chetnikRiflemanViews.front, chetnikAssaultViews.front, chetnikGunnerViews.front]
  const scene = new Neretva()
  scene.init()
  scene.clear = () => {}
  t.after(() => scene.end())
  t.mock.method(scene.ui, 'showMessage')
  scene.bringChetniks()
  for (const row of scene.ucestalost.keys()) scene.ucestalost.set(row, 0)
  for (const row of [scene.bliziRovovi, scene.daljiRovovi]) {
    assert.deepEqual(new Set(row.map(post => post.art)), new Set(expected))
    for (const post of row) {
      const sprite = post.view.view
      assert.equal(post.art.view, 'front')
      assert.ok(Math.abs(post.art.standingPixels * sprite.scaleOf(post.art) - sprite.height) < 1e-9)
      assert.equal(sprite.anchorAt(post.art).y, sprite.y + sprite.height / 2)
      assert.equal(post.body.kind.weapon.firearm, post.art.firearm)
    }
  }
  for (const art of expected) {
    const post = scene.bliziRovovi.find(post => post.art === art)
    const { body, cover, view, fighter } = post
    const health = scene.energija
    fighter.raise()
    for (let time = 0; fighter.risen && time < 15; time += 1 / 120) scene.update(1 / 120)
    assert.equal(fighter.risen, false, 'each soldier ducks after his actual volley')
    assert.equal(body.shotsFired, art.firearm === 'zb26' ? 5 : 2)
    assert.ok(Math.abs(health - scene.energija - 10) < 1e-8, 'a whole volley keeps the established damage')
    fighter.raise()
    scene.proveriPogotke([post], { x: cover.x, y: cover.y })
    assert.equal(body.dead, true, 'all three use the same clickable firing window')
    view.update(frontSoldier.fallTime / 2)
    assert.ok(view.fallen > 0 && view.fallen < 1, 'the prepared fall sinks behind the cover')
    body.update(frontSoldier.fallTime)
    scene.podizi(0)
    assert.notEqual(post.body, body)
    assert.equal(post.art, art)
    assert.equal(post.view, view)
    assert.equal(post.cover, cover)
    assert.equal(post.view.view.art, art)
    assert.equal(post.body.kind.weapon.firearm, art.firearm)
  }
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
  for (const { body, view, cover, fighter } of original) {
    loadAtlas(cover, 200, 300)
    assert.ok(cover.image.src.endsWith('/neretva-mirno/rov.webp'))
    assert.ok(scene.children.indexOf(cover) > scene.children.indexOf(view), 'cover is drawn in front of the figure')
    const { scale } = view.view
    assert.ok(Math.abs(view.opening.bottom - (cover.y + 14 * scale)) < 1e-9, 'the trench\'s lip')
    assert.ok(Math.abs(view.view.y - view.view.height / 2 - (view.opening.bottom - 76 * scale)) < 1e-9,
      'his head and shoulders show above the lip')
    assert.deepEqual([cover.width, cover.height], [100 * scale, 150 * scale])
    cover.render(ctx)
    assert.equal(draws.at(-1).smooth, false, 'far and near covers keep the pixel sampling')
    assert.equal(draws.at(-1).args[0], cover.image)
    fighter.raise()
    scene.proveriPogotke([{ body, view, cover, fighter }], { x: cover.x + 45 * scale, y: cover.y })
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
  const { chetnikRiflemanViews, chetnikAssaultViews, chetnikGunnerViews } = await import('/core/actor/soldiers/cetnikArt.js')
  const chetnikArts = [chetnikRiflemanViews.front, chetnikAssaultViews.front, chetnikGunnerViews.front]
  const factions = () => new Set(scene.sveSvabe.map(({ art }) => chetnikArts.includes(art) ? 'cetnici' : 'nemci'))
  t.mock.method(scene.ui, 'showMessage')
  assert.deepEqual([...factions()], ['nemci'])
  assert.ok(scene.background.image.src.endsWith('/neretva-zima/nemci.webp'))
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
  assert.ok(scene.background.image.src.endsWith('/neretva-mirno/cetnici.webp'))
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
  const names = ['belgrade', 'franjo-kluz', 'krupanj', 'neretva', 'solta', 'uprising']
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
  post.fighter.raise()
  scene.session.ready()
  scene.session.start()
  // a click lands where the screen draws the trench, at the screen's scale
  const { viewport } = await import('/core/io/canvas2d.js')
  scene.handleClick({ target: scene.canvas, pageX: post.cover.x * viewport.scale, pageY: (post.cover.y + 8) * viewport.scale })
  assert.equal(post.body.state, 'dead')
})
