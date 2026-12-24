import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { cameraAt, duration, soldiers, tankAt, tanks } from '/scenes/german-advance/Battle.js'
import { promoAt, promoDuration } from '/scenes/german-advance/PromoTimeline.js'
import { ambush } from '/scenes/german-advance/Ambush.js'
import { createPageElements } from '../../helpers/dom.js'

let BattleView, BattleScene
before(async() => {
  createPageElements()
  ;({ default: BattleView } = await import('/scenes/german-advance/BattleView.js'))
  ;({ default: BattleScene } = await import('/scenes/german-advance/BattleScene.js'))
})

test('the reaction fades to black before the logo, then the promo loops', () => {
  assert.equal(duration, 18)
  assert.equal(promoDuration, ambush.end + 6)
  assert.equal(promoAt(10).showBattle, true)
  assert.equal(promoAt(ambush.reactAt).sceneFade, 0)
  assert.equal(promoAt(ambush.fadeAt).sceneFade, 0)
  const middle = promoAt((ambush.fadeAt + ambush.end) / 2)
  assert.ok(Math.abs(middle.sceneFade - .5) < 1e-10)
  assert.equal(middle.logoOpacity, 0)
  assert.equal(promoAt(ambush.end).sceneFade, 1)
  assert.equal(promoAt(ambush.end).showBattle, false)
  assert.equal(promoAt(ambush.end).logoOpacity, 0)
  assert.ok(Math.abs(promoAt(ambush.end + .6).logoOpacity - .5) < 1e-10)
  for (const time of [ambush.end + 1.2, ambush.end + 3, promoDuration - .81]) {
    assert.equal(promoAt(time).logoOpacity, 1)
    assert.equal(promoAt(time).showBattle, false)
    assert.equal(promoAt(time).fade, 0)
  }
  assert.ok(promoAt(promoDuration - .01).fade > .99)
  assert.deepEqual(promoAt(promoDuration), promoAt(0))
  assert.equal(promoAt(ambush.end + 2).battleTime, ambush.end)
})

test('the existing bomber walks out of cover, throws once and his actual grenade destroys the catalogue tank', () => {
  const scene = new BattleScene()
  scene.seek(17.9)
  assert.equal(scene.bomber.state, 'idle')
  assert.equal(scene.bomber.x, ambush.hiddenX)
  assert.equal(scene.bomberView.visible, false)
  assert.ok(scene.bomberView.x - scene.bomberView.width / 2 > scene.cover.x - scene.cover.width / 2)
  assert.ok(scene.bomberView.x + scene.bomberView.width / 2 < scene.cover.x + scene.cover.width / 2)
  assert.ok(scene.cover.position.z < scene.bomber.z, 'the cover renders in front of the hidden soldier')
  scene.seek(18.4)
  assert.equal(scene.bomberView.visible, true)
  assert.equal(scene.bomber.state, 'move')
  assert.ok(scene.bomber.x > ambush.hiddenX && scene.bomber.x < ambush.x)
  scene.seek(18.82)
  assert.equal(scene.bomber.state, 'attack')
  const distance = scene.tanks.at(-1).x - scene.bomber.x
  assert.ok(distance > 4.7 && distance < 5.3, 'the bomber throws from farther away within his existing throwing range')
  assert.equal(scene.bomber.grenades, 1)
  scene.seek(19.1)
  assert.equal(scene.bomber.grenades, 0)
  assert.equal(scene.bomber.grenade.state, 'flight')
  assert.equal(scene.tanks.at(-1).actor.destroyed, false)
  scene.seek(19.8)
  const target = scene.tanks.at(-1)
  assert.equal(scene.bomber.grenade.bursts, 1)
  assert.equal(target.actor.state, 'dead')
  assert.equal(target.actor.health.alive, false)
  assert.equal(scene.guard.dead, true, 'the grenade kills the nearby NCO')
  const fallen = scene.infantry.filter(({ body }) => body.dead)
  assert.ok(fallen.length >= 2, 'another nearby escort is caught in the blast')
  assert.ok(fallen.every(({ body }) => body.hitBy === scene.bomber))
  assert.ok(scene.infantry.some(({ spec, body }) => spec.group === tanks.at(-1).group && body.alive))
  const stopped = target.x
  scene.seek(22)
  assert.equal(target.x, stopped)
  assert.equal(scene.bomber.shotsFired, 1)
  const { stateTime } = target.actor
  scene.seek(22)
  assert.equal(target.actor.stateTime, stateTime, 'a paused redraw never advances the actors or their fire')
  assert.equal(promoAt(ambush.fadeAt).logoOpacity, 0)
  scene.seek(0)
  assert.equal(scene.bomber.x, ambush.hiddenX)
  assert.equal(scene.bomber.grenades, 1)
  assert.equal(scene.bomber.grenade.bursts, 0)
  assert.equal(scene.tanks.at(-1).actor.state, 'move')
  assert.equal(scene.tanks.at(-1).actor.health.alive, true)
})

test('the nearest guard reacts to the emerging bomber before the grenade is thrown', () => {
  const scene = new BattleScene()
  scene.seek(ambush.noticeAt - .05)
  const officer = scene.infantry.find(({ spec }) => spec.kind === 'officer' && spec.group === tanks.at(-1).group).body
  assert.notEqual(officer.state, 'attack', 'the officer waits until the bomber starts his throwing swing')
  assert.equal(ambush.noticeAt, ambush.throwAt)
  scene.seek(ambush.noticeAt + .1)
  const { body, view } = scene.infantry.find(({ body }) => body === scene.guard)
  assert.equal(body, officer)
  assert.ok(body.shotsFired > 0)
  assert.equal(body.bullets, null)
  assert.equal(body.kind.special, true)
  assert.equal(body.state, 'attack')
  assert.equal(body.vx, 0)
  assert.equal(body.forward, Math.sign(scene.bomber.x - body.x))
  assert.equal(view.animation.name, 'attack')
  assert.ok(view.animation.time >= 0 && view.animation.time < .2, 'the firing action starts at the reaction')
  assert.equal(scene.bomber.grenades, 1)
  assert.equal(scene.tanks.at(-1).actor.destroyed, false)
})

test('the tank escort turns on the bomber before the scene fades, without showing his fate', () => {
  const scene = new BattleScene()
  scene.seek(ambush.reactAt + .12)
  const escort = scene.infantry.filter(({ spec }) => spec.group === tanks.at(-1).group)
  for (const { body } of escort) {
    if (body.dead) {
      assert.equal(body.state, 'dead')
      assert.equal(body.vx, 0)
      continue
    }
    assert.equal(body.forward, Math.sign(scene.bomber.x - body.x))
    assert.equal(body.state, body.kind.weapon ? 'attack' : 'special')
    assert.equal(body.vx, 0)
    assert.equal(body.bullets, null)
  }
  assert.equal(promoAt(ambush.reactAt + .12).sceneFade, 0)
  scene.seek(ambush.end)
  assert.equal(scene.bomber.alive, true, 'the scene does not decide the bomber\'s fate')
  assert.equal(promoAt(ambush.end).showBattle, false)
})

test('the muzzle flash of a German is drawn at his own scale, near and far', async() => {
  const { shot } = await import('/core/gameplay/bodies/soldiers/SideSoldier.js')
  const { flashWidths } = await import('/core/actor/effects/MuzzleFlash.js')
  const scene = new BattleScene()
  for (const index of [0, 6]) {
    const { body, view } = scene.infantry[index]
    scene.seek(soldiers[index].phase + shot.aim + .05)
    assert.equal(view.flash.visible, true, soldiers[index].kind)
    const width = scene.projection(body).length(flashWidths.smallArm)
    assert.ok(Math.abs(view.flash.width / width - 1) < .1, `${view.flash.width} px where his flash is ${width} px`)
  }
})

test('the army advances left in world space while the camera passes through its ranks', () => {
  const scene = new BattleScene()
  scene.seek(1)
  for (const { body, spec } of scene.infantry) assert.ok(body.x < spec.x)
  for (const tank of tanks) assert.ok(tankAt(tank, 1).x < tankAt(tank, 0).x)
  assert.ok(cameraAt(3)[0] > cameraAt(0)[0], 'the camera approaches the army on the right')
  assert.ok(cameraAt(18)[0] < cameraAt(0)[0], 'the camera follows the later ranks to the left')
  for (let step = 0; step <= duration * 60; step++) {
    const time = step / 60
    const camera = cameraAt(time)
    assert.ok(camera.every(Number.isFinite))
    assert.ok(camera[1] > 0)
    if (step) {
      const previous = cameraAt(time - 1 / 60)
      assert.ok(Math.hypot(...camera.map((value, i) => value - previous[i])) < .1, 'no camera jump at added keys')
    }
  }
  assert.ok(cameraAt(18)[2] > cameraAt(8.65)[2] + 9, 'the camera passes successive ranks instead of pulling back across empty grass')
})

test('the shared infantry owns its walk, kneel, fire and signal transitions', () => {
  const scene = new BattleScene()
  const seen = new Set()
  for (let tick = 0; tick <= 18 * 60; tick++) {
    scene.seek(tick / 60)
    for (const { body, view } of scene.infantry) {
      seen.add(view.animation.name)
      assert.equal(body.bullets, null, 'promo gunfire plays without spawning flying bullets')
      if (body.state === 'special') {
        assert.equal(body.vx, 0)
        assert.equal(body.shotsFired, 0)
      }
      if (body.state === 'kneel') assert.equal(body.vx, 0)
    }
  }
  for (const name of ['walk', 'special', 'attack', 'kneel', 'crouchWalk', 'crouchAttack']) assert.ok(seen.has(name), name)
  assert.ok(scene.infantry.some(({ body }) => body.shotsFired > 0), 'the firing action still runs')
})

test('a preview redraw cannot overwrite an open game', () => {
  const view = new BattleView({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }) }) })
  view.meadow = {}
  view.drawBattle = () => assert.fail('the preview must not render while a game is open')
  window.history.replaceState(null, '', '/#krupanj')
  try {
    view.render(21)
  } finally {
    window.history.replaceState(null, '', '/')
  }
})

test('the actual view fades the battle into the wordmark in landscape and portrait frames', () => {
  for (const [canvasWidth, canvasHeight] of [[960, 540], [360, 800]]) {
    const text = [], transforms = [], battles = [], mirrors = []
    const context = {
      canvas: { width: canvasWidth, height: canvasHeight },
      createRadialGradient: () => ({ addColorStop() {} }),
      save() {}, restore() {}, beginPath() {}, rect() {}, clip() {}, fillRect() {},
      moveTo() {}, lineTo() {}, closePath() {}, fill() {},
      setTransform: (...values) => transforms.push(values),
      translate: (...values) => mirrors.push(['translate', ...values]),
      scale: (...values) => mirrors.push(['scale', ...values]),
      fillText(value, x, y) {
        text.push({ value, x, y, alpha: this.globalAlpha, font: this.font })
      },
    }
    const view = new BattleView({ getContext: () => context })
    view.meadow = {}
    view.drawBattle = time => battles.push(time)
    view.render(12)
    assert.deepEqual(battles, [12])
    assert.deepEqual(mirrors, [], 'the battle uses its native right-to-left coordinates without reflecting the scene')
    assert.equal(text.length, 0)
    view.render(ambush.end + .6)
    assert.deepEqual(battles, [12])
    assert.deepEqual(text.map(item => item.value), ['Partisan', 'Games'])
    assert.ok(text.every(item => Math.abs(item.alpha - .5) < 1e-10))
    battles.length = text.length = 0
    view.render(ambush.end + 3)
    assert.equal(battles.length, 0, 'no hidden terrain or actor rendering during the end card')
    assert.ok(text.every(item => item.alpha === 1 && item.x === 240 && item.y > 0 && item.y < 270))
    const scale = Math.min(canvasWidth / 480, canvasHeight / 270)
    assert.deepEqual(transforms.at(-1), [scale, 0, 0, scale, (canvasWidth - 480 * scale) / 2, (canvasHeight - 270 * scale) / 2])
    const held = [...text]
    text.length = 0
    view.render(ambush.end + 3)
    assert.deepEqual(text, held, 'redrawing a paused frame does not advance the promo')
    text.length = 0
    view.render(promoDuration)
    assert.equal(text.length, 0, 'the next loop begins with the march, not a stale wordmark')
  }
})

test('the shared soldier views and catalogue tanks keep the advancing ranks in frame', () => {
  const scene = new BattleScene()
  assert.equal(scene.infantry.length, 9)
  assert.equal(scene.tanks.length, 3)
  assert.equal(new Set(soldiers.map(unit => unit.kind)).size, 4)
  for (const tank of tanks) assert.equal(soldiers.filter(unit => unit.group === tank.group).length, 3)
  for (let time = 8; time <= 18; time += .25) {
    scene.seek(time)
    const infantry = scene.infantry.filter(({ body, view }) => scene.project(body).scale > 0 && view.x > 12 && view.x < 468
      && view.y - view.height / 2 < 260 && view.y + view.height / 2 > 166)
    assert.ok(infantry.length >= 2, `the frame contains accompanying infantry at ${time}s`)
    assert.ok(infantry.some(({ view }) => view.x > 120 && view.x < 360), `the centre is occupied at ${time}s`)
    assert.ok(scene.tanks.some(tank => scene.project(tank).scale > 0 && tank.actor.x > 0 && tank.actor.x < 480))
    assert.ok(scene.infantry.every(({ body }) => body.forward === -1))
  }
})
