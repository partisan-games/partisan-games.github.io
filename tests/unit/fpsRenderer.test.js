import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadImages } from './helpers/images.js'
import { iconImages } from '/core/io/icons.js'

const sight = `/assets/images/${iconImages.sight}`

test('first-person pictures finish loading before the view is ready to start', async t => {
  loadImages(t)
  const { default: FPSRenderer } = await import('/core3d/actor/FPSRenderer.js')
  const renderer = new FPSRenderer()
  t.after(() => renderer.remove())
  const drawn = []
  Object.defineProperty(renderer, 'ctx', { value: { clearRect() {}, drawImage: image => drawn.push(image) } })

  await renderer.imagesLoaded()
  renderer.render()

  assert.equal(drawn.length, 2)
  assert.ok(renderer.weaponImg.naturalWidth > 0)
  assert.ok(renderer.targetImg.naturalWidth > 0)
})

test('another weapon picture asked for is drawn once it loads, not the one drawn before', async t => {
  loadImages(t)
  const { default: FPSRenderer, heldWeapons } = await import('/core3d/actor/FPSRenderer.js')
  const renderer = new FPSRenderer()
  t.after(() => renderer.remove())
  const drawn = []
  Object.defineProperty(renderer, 'ctx', { value: { clearRect() {}, drawImage: image => drawn.push(image.src) } })
  await renderer.imagesLoaded()
  const woman = `/assets/images/${heldWeapons.female.mp40}`
  renderer.weaponSrc = woman
  renderer.render()
  assert.ok(!drawn.some(src => src.endsWith('savo.png')), 'the old picture is not drawn in its place')
  await new Promise(resolve => {
    queueMicrotask(resolve)
  })
  drawn.length = 0
  renderer.render()
  assert.equal(drawn[0], woman)
})

test('each held weapon sits slightly inward from geometric aim, keeping the crosshair clear after resizing and while moving', async t => {
  const { default: FPSRenderer, heldWeapons } = await import('/core3d/actor/FPSRenderer.js')
  const { default: male } = await import('/assets/images/sources/weapons/rajlovac-fps/generation.json', { with: { type: 'json' } })
  const { default: female } = await import('/assets/images/sources/weapons/rajlovac-fps/partizanka-generation.json', { with: { type: 'json' } })
  // the points each picture was measured with: the original rifle's, then those of the drawings made after it
  const measured = [[heldWeapons.male.rifle, { frontSight: [274, 16], receiverAxis: [430, 192] }],
    ...Object.entries(male.anchors).map(([gun, points]) => [heldWeapons.male[gun], points]),
    ...Object.entries(female.anchors).map(([gun, points]) => [heldWeapons.female[gun], points])]
  assert.equal(measured.length, 6)
  const dimensions = ['innerWidth', 'innerHeight'].map(key => [key, Object.getOwnPropertyDescriptor(window, key)])
  const renderer = new FPSRenderer()
  t.after(() => {
    renderer.remove()
    for (const [key, descriptor] of dimensions)
      if (descriptor) Object.defineProperty(window, key, descriptor)
      else delete window[key]
  })
  const drawn = []
  const ctx = { clearRect() {}, drawImage: (...args) => drawn.push(args) }
  Object.defineProperty(renderer, 'ctx', { value: ctx })
  renderer.targetImg = { src: sight, complete: true, naturalWidth: 48, width: 48, height: 48 }

  for (const [picture, { frontSight, receiverAxis }] of measured) for (const [width, height] of [[1536, 704], [640, 360], [390, 844], [3840, 2160]]) {
    Object.defineProperties(window, {
      innerWidth: { value: width, configurable: true },
      innerHeight: { value: height, configurable: true },
    })
    renderer.handleResize()
    renderer.weaponSrc = `/assets/images/${picture}`
    renderer.weaponImg = { src: renderer.weaponSrc, complete: true, naturalWidth: 576, width: 576, height: 280 }
    for (const moving of [false, true]) {
      renderer.moving = moving
      for (const time of [0, .41, Math.PI / 4, 2.3]) {
        drawn.length = 0
        renderer.render(time)
        assert.equal(drawn.length, 2)
        const [gun, target] = drawn
        const [, x, y, w, h] = gun
        const centreX = target[1] + renderer.targetImg.width / 2
        const centreY = target[2] + renderer.targetImg.height / 2
        const front = { x: x + frontSight[0] * w / 576, y: y + frontSight[1] * h / 280 }
        const receiver = { x: x + receiverAxis[0] * w / 576, y: y + receiverAxis[1] * h / 280 }
        const slope = (receiver.x - front.x) / (receiver.y - front.y)
        const aimedX = front.x + (centreY - front.y) * slope
        const quarter = (front.y - centreY) * slope / 4
        const inwardShift = Math.sign(quarter) * Math.min(Math.abs(quarter), renderer.targetImg.width / 2)
        const tolerance = (moving ? 6 : 1) * (1 + Math.abs(slope)) + 1e-8
        assert.equal(gun[0], renderer.weaponImg)
        assert.ok(y > target[2] + renderer.targetImg.height, 'the whole weapon stays below the crosshair')
        assert.ok(Math.abs(aimedX - (centreX - inwardShift)) <= tolerance,
          'the visual shift removes one quarter of the geometric sideways offset, at most half the crosshair')
        assert.ok(Math.abs(aimedX - centreX) <= renderer.targetImg.width / 2 + tolerance,
          'the barrel still points close to the crosshair')
        assert.ok(y + h >= height, 'cropped sleeve stays against the bottom, including when swaying')
        assert.ok(Math.abs(w / h - 576 / 280) < 1e-8, 'the drawing keeps its proportions')
        assert.equal(ctx.imageSmoothingEnabled, false, 'pixel art stays sharp when scaled')
      }
    }
  }
})

test('the crosshair is centred on the screen, where the shots go, however long the player has been moving', async t => {
  const { default: FPSRenderer } = await import('/core3d/actor/FPSRenderer.js')
  const renderer = new FPSRenderer({ weaponSrc: null })
  t.after(() => renderer.remove())
  const drawn = []
  Object.defineProperty(renderer, 'ctx', { value: { clearRect() {}, drawImage: (img, x, y) => drawn.push([x, y]) } })
  renderer.targetImg = { src: sight, complete: true, naturalWidth: 32, width: 32, height: 32 }

  renderer.render(0)
  renderer.render(1.3)

  const centre = [(window.innerWidth - 32) / 2, (window.innerHeight - 32) / 2]
  assert.deepEqual(drawn, [centre, centre])
})

test('a hit marks the way it came from at the edge of the screen, and the mark fades', async t => {
  const { default: FirstPersonView } = await import('/core3d/actor/characters/FirstPersonView.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { PerspectiveCamera } = await import('three')
  const player = new Character({ x: 0, z: 0, yaw: 0 })
  const view = new FirstPersonView(player, { camera: new PerspectiveCamera(), weaponSrc: null })
  t.after(() => view.end())
  const arcs = []
  t.mock.method(view.renderer, 'render', () => {})
  t.mock.method(view.renderer, 'drawPain', () => {})
  t.mock.method(view.renderer, 'drawHitFrom', (angle, strength) => arcs.push({ angle, strength }))
  const shooter = (x, z) => {
    const body = new Character({ x, z })
    player.takeHit(1, body)
    view.update(.1)
    return arcs.at(-1).angle
  }
  assert.ok(Math.abs(shooter(10, 0) + Math.PI / 2) < 1e-9, 'one ahead marks the top')
  assert.ok(Math.abs(Math.abs(shooter(0, -10)) - Math.PI) < 1e-9, 'one on the left marks the left, as its right is +z')
  assert.ok(Math.abs(shooter(-10, 0) - Math.PI / 2) < 1e-9, 'one behind marks the bottom')
  arcs.length = 0
  view.update(1)
  assert.equal(arcs.length, 3, 'each shooter keeps his mark for a while')
  assert.ok(arcs.every(({ strength }) => strength < 1))
  arcs.length = 0
  view.update(1)
  assert.equal(arcs.length, 0, 'then they fade away')
})

test('the bar under the crosshair shows the gun readying while it cannot fire, and else the heat of its barrels', async t => {
  const { default: FirstPersonView } = await import('/core3d/actor/characters/FirstPersonView.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { PerspectiveCamera } = await import('three')
  const gun = { readiness: 1, heat: 0 }
  const view = new FirstPersonView(new Character({ x: 0, z: 0 }), { camera: new PerspectiveCamera(), weaponSrc: null,
    readiness: () => gun.readiness, heat: () => gun.heat })
  t.after(() => view.end())
  const bars = []
  t.mock.method(view.renderer, 'render', () => {})
  t.mock.method(view.renderer, 'drawCharge', (share, color) => bars.push({ share, heated: Boolean(color) }))
  view.update(.1)
  assert.deepEqual(bars, [], 'ready and cold, no bar')
  gun.heat = .4
  view.update(.1)
  assert.deepEqual(bars.pop(), { share: .4, heated: true })
  gun.readiness = .25
  view.update(.1)
  assert.deepEqual(bars.pop(), { share: .25, heated: false })
})

test('with no gun given, the bar under the crosshair shows the gun the player carries working its bolt after a shot', async t => {
  const { default: FirstPersonView } = await import('/core3d/actor/characters/FirstPersonView.js')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { firearmOf } = await import('/core/gameplay/Firearm.js')
  const { PerspectiveCamera } = await import('three')
  const player = new Character({ x: 0, z: 0, gun: firearmOf('mauserM24'), actions: { attack: .1 } })
  const view = new FirstPersonView(player, { camera: new PerspectiveCamera(), weaponSrc: null })
  t.after(() => view.end())
  const bars = []
  t.mock.method(view.renderer, 'render', () => {})
  t.mock.method(view.renderer, 'drawCharge', share => bars.push(share))
  view.update(.01)
  assert.deepEqual(bars, [], 'loaded, no bar')
  player.attack()
  for (let i = 0; i < 30 && !(player.gun.wait > 0); i++) player.update(.01)
  view.update(.01)
  assert.ok(bars.at(-1) < .2, `just fired: ${bars.at(-1)}`)
  for (let i = 0; i < 1000 && player.gun.wait > 0; i++) {
    player.update(.01)
    view.update(.01)
  }
  assert.ok(bars.every((share, i) => !i || share >= bars[i - 1]), 'it fills')
  const drawn = bars.length
  view.update(.01)
  assert.equal(bars.length, drawn, 'ready again, no bar')
})

test('a blow tells its target who struck it', async() => {
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const target = new Character({ x: 1, health: 1000 })
  const striker = new Character({ targets: [target], reach: 3, actions: { attack: .1 } })
  striker.attack()
  for (let i = 0; i < 10; i++) striker.update(1 / 30)
  assert.equal(target.hitBy, striker)
})
