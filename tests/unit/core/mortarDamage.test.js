import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadAtlas } from '../helpers/atlas.js'

let Mortar, MortarSprite, sideProjection
before(async() => {
  createPageElements()
  ;({ default: Mortar } = await import('/core/gameplay/bodies/artillery/Mortar.js'))
  ;({ default: MortarSprite } = await import('/core/actor/artillery/MortarSprite.js'))
  ;({ sideProjection } = await import('/core/actor/projection.js'))
})

const context = () => {
  const commands = []
  return { commands, save() {}, restore() {},
    translate: (...args) => commands.push(['translate', ...args]),
    rotate: (...args) => commands.push(['rotate', ...args]),
    scale: (...args) => commands.push(['scale', ...args]),
    drawImage: (image, ...args) => commands.push(['draw', image, ...args]) }
}

test('mortar damage keeps all three parts registered while aiming and facing either way', t => {
  for (const yaw of [0, Math.PI]) for (const elevation of [Math.PI / 4, 1.1, 85 * Math.PI / 180]) {
    const body = new Mortar({ x: 5, yaw })
    body.elevation = elevation
    const view = new MortarSprite(body, { projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
    t.mock.method(view.smoke, 'render', () => {})
    loadAtlas(view, 104, 28)
    loadAtlas(view.bipod, 58, 56)
    loadAtlas(view.plate, 74, 26)
    const healthy = context()
    view.render(healthy)
    body.takeHit(body.health.maximum * .41)
    const unloaded = context()
    view.render(unloaded)
    assert.deepEqual(unloaded.commands, healthy.commands, 'loading a damage skin does not hide the mortar')
    for (const [name, width, height] of [['cev', 104, 28], ['dvonozac', 58, 56], ['ploca', 74, 26]])
      loadAtlas(view.damagedParts[name], width, height)
    const damaged = context()
    view.render(damaged)
    const geometry = ctx => ctx.commands.map(command => command[0] === 'draw' ? [command[0], ...command.slice(2)] : command)
    assert.deepEqual(geometry(damaged), geometry(healthy), 'damage changes the picture without moving pivots or feet')
    const images = ctx => ctx.commands.filter(command => command[0] === 'draw').map(command => command[1])
    assert.deepEqual(images(damaged).map(image => image.src.split('/').at(-1)),
      ['dvonozac-damaged.webp', 'cev-damaged.webp', 'ploca-damaged.webp'])
    assert.equal(body.burning, false, 'damage does not set a mortar on fire')
    body.setState('dead')
    view.update(0)
    assert.equal(body.burning, false)
    assert.equal(Boolean(view.burning), false, 'a destroyed mortar has no sustained fire')
    assert.equal(view.flame, undefined)
    const dead = context()
    view.render(dead)
    assert.deepEqual(images(dead).map(image => image.src.split('/').at(-1)), ['cev-damaged.webp', 'ploca-damaged.webp'],
      'the damaged parts remain visible until the shattered replacement loads')
    loadAtlas(view.wreck, 192, 96)
    const shattered = context()
    view.render(shattered)
    assert.deepEqual(images(shattered).map(image => image.src.split('/').at(-1)), ['wreck.webp'],
      'destroyed mortar draws only the blast-shattered wreck, not an intact tube or plate')
    assert.deepEqual(shattered.commands.find(command => command[0] === 'translate'), ['translate', 200, 400])
    assert.deepEqual(shattered.commands.find(command => command[0] === 'scale'), ['scale', body.forward, 1])
    assert.deepEqual(shattered.commands.find(command => command[0] === 'draw').slice(2), [-48, -44, 96, 48],
      'the wreck keeps its physical scale and ground anchor regardless of the former firing elevation')
    body.update(.5)
    view.update(.5)
    const settled = context()
    view.render(settled)
    assert.deepEqual(settled.commands, shattered.commands, 'scattered parts remain settled on the ground')
  }
})

test('dead emits finite smoke, wreck is cold, and presentation pauses at 30 and 120 FPS', t => {
  for (const fps of [30, 120]) {
    const body = new Mortar({ x: 5 })
    const view = new MortarSprite(body, { projection: sideProjection({ pxPerMeter: 40, groundY: 400 }) })
    const smokeDraw = t.mock.method(view.smoke, 'render', () => {})
    loadAtlas(view.wreck, 192, 96)
    assert.equal(body.states.includes('wreck'), true)
    const tick = dt => {
      body.update(dt)
      view.update(dt)
    }
    const live = seconds => {
      for (let i = 0; i < Math.round(seconds * fps); i++) tick(1 / fps)
    }
    body.setState('dead')
    live(.5)
    assert.ok(view.smoke.sparks.length > 10, 'smoke is a grey cloud, with no flame')
    assert.ok(view.smoke.sparks.every(puff => Math.abs(puff.dx) < -puff.dy), 'smoke rises, not to all sides')
    assert.equal(view.flame, undefined)
    const paused = view.smoke.sparks.map(particle => ({ ...particle }))
    tick(0)
    assert.deepEqual(view.smoke.sparks.map(particle => ({ ...particle })), paused)
    view.render(context())
    assert.equal(smokeDraw.mock.callCount(), 1)
    body.setState('wreck')
    tick(0)
    assert.equal(body.state, 'wreck', 'dead can become a cold wreck')
    assert.equal(view.smoke.sparks.length, 0, 'changing to wreck clears every remaining puff immediately')
    view.render(context())
    assert.equal(smokeDraw.mock.callCount(), 1, 'wreck does not render smoke')
    body.setState('dead')
    live(.5)
    assert.ok(view.smoke.sparks.length > 0, 'returning to dead restarts the transient effect')
    live(6)
    assert.equal(view.smoke.sparks.length, 0, 'all smoke naturally dissipates')
    live(6)
    assert.equal(view.smoke.sparks.length, 0, 'smoke does not resume after dissipating')
    body.setState('wreck')
    tick(0)
    body.setState('idle')
    assert.equal(body.state, 'wreck', 'cold wreck cannot become a live mortar')
  }
})

test('transient mortar smoke uses the same smoke renderer as other 2D actors', async t => {
  const { default: Flame } = await import('/core/actor/effects/Flame.js')
  const { default: FadingSmoke } = await import('/core/actor/effects/FadingSmoke.js')
  const render = t.mock.method(Flame.prototype, 'render', () => {})
  const smoke = new FadingSmoke()
  smoke.start(100, 200)
  smoke.update(.2)
  smoke.render()
  assert.equal(render.mock.callCount(), 1)
  assert.deepEqual(render.mock.calls[0].arguments, [true], 'reuse the standard smoke appearance, never the fire palette')
})
