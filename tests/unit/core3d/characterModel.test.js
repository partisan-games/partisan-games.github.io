import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'
import { motionClip } from '../helpers/motions.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'

/** A model 1.8 m tall with a clip for standing, walking, one attack and dying. */
function figure() {
  const mesh = new THREE.Group()
  mesh.add(new THREE.Mesh(new THREE.BoxGeometry(.5, 1.8, .4).translate(0, .9, 0)))
  mesh.userData.animations = [['Idle', 2], ['Walk', 1], ['Swing', .8], ['Dying', 1.5]]
    .map(([name, seconds]) => new THREE.AnimationClip(name, seconds, []))
  return { mesh, animDict: { idle: 'Idle', walk: 'Walk', attack: 'Swing', dead: 'Dying' } }
}

test('broken shot sound and particle effects do not interrupt damage or the next world object', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const warn = t.mock.method(console, 'warn', () => {})
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { default: Particles } = await import('/core3d/Particles.js')
  const { default: World } = await import('/core/World.js')
  const enemy = new Character({ x: 1, health: 200 })
  const body = new Character({ reach: 10, targets: [enemy], damage: [40, 40] })
  const model = new CharacterModel(body, { ...figure(), attackSound: 'rifle.mp3' })
  model.ricochet = new Particles({ num: 1 })
  const sound = t.mock.method(model.attackSound, 'play', () => {
    throw new Error('bad sound')
  })
  const particles = t.mock.method(model.ricochet, 'reset', () => {
    throw new Error('bad particles')
  })
  new THREE.Scene().add(model.mesh)
  t.after(() => model.end())
  const world = new World()
  let ticks = 0
  world.add(body, model, { update: () => {
    ticks++
  } })
  for (let i = 0; i < 2; i++) {
    body.attack()
    world.update(.5, i * .5)
    await Promise.resolve()
  }
  assert.equal(enemy.health.current, 120)
  assert.equal(ticks, 2)
  assert.equal(sound.mock.calls.length, 1)
  assert.equal(particles.mock.calls.length, 1)
  assert.equal(warn.mock.calls.length, 2)
})

test('a character model stands on its body\'s feet, faces its way and plays the clip of what it does', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, clipLengths, modelSize } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  const actions = clipLengths(mesh.userData.animations, animDict)
  assert.deepEqual(actions, { attack: .8 })
  const size = modelSize(mesh)
  assert.ok(Math.abs(size.height - 1.8) < 1e-6 && Math.abs(size.length - .4) < 1e-6, JSON.stringify(size))

  const body = new Character({ x: 3, z: -2, yaw: Math.PI / 2, size, actions })
  const model = new CharacterModel(body, { mesh, animDict })
  assert.equal(model.clip, 'idle')
  model.update(0)
  assert.deepEqual(model.mesh.position.toArray(), [3, 0, -2])
  const ahead = model.mesh.getWorldDirection(new THREE.Vector3()).negate()
  assert.ok(ahead.distanceTo(new THREE.Vector3(0, 0, -1)) < 1e-9, 'yaw a quarter left faces -z')

  body.steer({ ahead: 1 })
  body.update(1 / 30)
  model.update(1 / 30)
  assert.equal(model.clip, 'walk')
  body.attack()
  model.update(1 / 30)
  assert.equal(model.clip, 'attack')
  body.takeHit(1000)
  model.update(1 / 30)
  assert.equal(model.clip, 'dead')
})

test('a character with a crouch clip crouches on its button when it stands, fires crouched and walks', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, clipLengths } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  mesh.userData.animations.push(new THREE.AnimationClip('Crouching', 2, []), new THREE.AnimationClip('Crouch Fire', 1, []))
  assert.ok(!new Character({ actions: {} }).acts.includes('crouch'), 'one that cannot crouch has no such button')
  const body = new Character({ actions: clipLengths(mesh.userData.animations, animDict), crouch: true })
  const model = new CharacterModel(body, { mesh, animDict: { ...animDict, crouch: 'Crouching', crouchAttack: 'Crouch Fire' } })
  body.act('crouch')
  model.update(1 / 30)
  assert.equal(model.clip, 'crouch')
  body.attack()
  model.update(1 / 30)
  assert.equal(model.clip, 'crouchAttack', 'crouched, it fires from the crouch')
  body.update(5)
  body.steer({ ahead: 1 })
  body.update(1 / 30)
  model.update(1 / 30)
  assert.equal(model.clip, 'walk')
  body.act('crouch')
  assert.equal(body.crouched, false, 'the button gets it up again')
})

test('a burst longer than its clip shakes on in a loop, a shot as long as its clip plays once', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { firearmOf } = await import('/core/gameplay/Firearm.js')
  const { default: CharacterModel, clipLengths } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  mesh.userData.animations.push(new THREE.AnimationClip('Rapid Fire', .5, []))
  const dict = { ...animDict, crouchAttack: 'Rapid Fire' }
  const body = new Character({ actions: clipLengths(mesh.userData.animations, dict), gun: firearmOf('mg42') })
  const model = new CharacterModel(body, { mesh, animDict: dict })
  body.attack('crouchAttack')
  model.update(1 / 30)
  assert.equal(model.actions.crouchAttack.loop, THREE.LoopRepeat)
  const rifleman = new Character({ actions: clipLengths(mesh.userData.animations, dict), gun: firearmOf('mauserM24') })
  const rifle = new CharacterModel(rifleman, { mesh: mesh.clone(), animations: mesh.userData.animations, animDict: dict })
  rifleman.attack()
  rifle.update(1 / 30)
  assert.equal(rifle.actions.attack.loop, THREE.LoopOnce)
})

test('figures of one model go through their standing and walking clips each from its own point, at ease at its own pace; a blow starts at its beginning', async t => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, clipLengths } = await import('/core3d/actor/characters/CharacterModel.js')
  const [first, second] = [.25, .75].map(draw => {
    const { mesh, animDict } = figure()
    const body = new Character({ actions: clipLengths(mesh.userData.animations, animDict) })
    const random = t.mock.method(Math, 'random', () => draw)
    const model = new CharacterModel(body, { mesh, animDict })
    random.mock.restore()
    return { body, model }
  })
  const near = (a, b) => Math.abs(a - b) < 1e-9
  assert.ok(near(first.model.actions.idle.time, .5) && near(second.model.actions.idle.time, 1.5),
    'each stands from his own point of the 2 s clip')
  assert.notEqual(first.model.actions.idle.getEffectiveTimeScale(), second.model.actions.idle.getEffectiveTimeScale())
  for (const { body, model } of [first, second]) {
    body.steer({ ahead: 1 })
    body.update(1 / 30)
    model.update(0)
  }
  assert.ok(near(first.model.actions.walk.time, .25) && near(second.model.actions.walk.time, .75), 'and walks so')
  first.body.attack()
  first.model.update(0)
  assert.equal(first.model.actions.attack.time, 0)
})

test('a walk breaking into a run goes on from the step it is at, quickening, and so does the run slowing to a walk', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  mesh.userData.animations.push(new THREE.AnimationClip('Run', .6, []))
  const body = new Character()
  const model = new CharacterModel(body, { mesh, animDict: { ...animDict, run: 'Run' } })
  body.steer({ ahead: 1 })
  model.update(1 / 30)
  model.anim.mixer.update(.3)
  const walked = model.actions.walk.time / 1
  body.steer({ ahead: 1, running: true })
  model.update(0)
  assert.equal(model.clip, 'run')
  assert.ok(Math.abs(model.actions.run.time / .6 - walked) < 1e-6, 'the run takes the step of the walk')
  model.anim.mixer.update(.1)
  const ran = model.actions.run.time / .6
  body.steer({ ahead: 1 })
  model.update(0)
  assert.ok(Math.abs(model.actions.walk.time / 1 - ran) < 1e-6, 'and the walk that of the run')
})

test('with no run clip of its own, a character runs its walk faster, and plays it back to front going back', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const mesh = new THREE.Group()
  mesh.add(new THREE.Mesh(new THREE.BoxGeometry(.5, 1.8, .4)))
  mesh.userData.animations = [new THREE.AnimationClip('Idle', 2, []), new THREE.AnimationClip('Walk', 1, [])]
  const body = new Character()
  const model = new CharacterModel(body, { mesh, animDict: { idle: 'Idle', walk: 'Walk' } })
  body.steer({ ahead: 1, running: true })
  model.update(1 / 30)
  assert.equal(model.clip, 'run')
  assert.equal(model.actions.run.getEffectiveTimeScale(), 1.5)
  body.steer({ ahead: -1, running: true })
  model.update(1 / 30)
  assert.equal(model.actions.run.getEffectiveTimeScale(), -1.5)
})

test('a backward jump starts at its last pose and plays in reverse; a later forward jump resets it', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  mesh.userData.animations.push(new THREE.AnimationClip('Jump', 1, []))
  animDict.jump = 'Jump'
  const body = new Character({ actions: { jump: 1 } })
  const model = new CharacterModel(body, { mesh, animDict })
  body.steer({ ahead: -1 })
  body.jump()
  model.update(0)
  const action = model.actions.jump
  assert.equal(model.clip, 'jump')
  assert.equal(action.getEffectiveTimeScale(), -1)
  assert.equal(action.time, 1)
  model.update(.2)
  assert.ok(Math.abs(action.time - .8) < 1e-9)
  assert.equal(action.paused, false)
  body.update(1.1)
  model.update(0)
  body.steer({ ahead: 1 })
  body.jump()
  model.update(0)
  assert.equal(model.clip, 'jump')
  assert.equal(action.time, 0)
  assert.equal(action.getEffectiveTimeScale(), 1)
  model.update(.2)
  assert.ok(Math.abs(action.time - .2) < 1e-9)
})

test('a flying character under a floating box lands on the ground below, not on top of the box', async() => {
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const floor = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 40))
  floor.position.set(0, -.5, 0)
  const box = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 5))
  box.position.set(0, 5.5, 0)
  const { groundAt } = worldQueries([floor, box])
  const body = new Character({ x: 6, jumping: 'fly', groundAt })
  body.jump(.28)
  body.x = 0
  for (let i = 0; i < 60; i++) {
    body.update(1 / 30)
    assert.ok(body.feet < 3, `its feet stay under the box, at ${body.feet}`)
  }
  assert.ok(Math.abs(body.feet) < 1e-9, 'it lands on the floor')
})

test('the camera hurries after a falling character, even one with no clips', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterChase } = await import('/core3d/actor/characters/CharacterChase.js')
  const climb = body => {
    const mesh = new THREE.Object3D(), camera = new THREE.PerspectiveCamera()
    const chase = new CharacterChase(body, { mesh, clip: null }, { camera })
    // the first frame puts the camera in its place
    chase.update(0)
    const start = camera.position.y
    mesh.position.y = 10
    chase.update(1 / 30)
    return camera.position.y - start
  }
  const standing = climb(new Character())
  const falling = new Character({ jumping: 'fly', y: 20 })
  falling.y = 20
  falling.vy = -5
  assert.ok(climb(falling) > standing * 3, 'it follows a fall four times as fast')
})

test('a chase the scene raises and draws back stands there before the first frame, so the start screen shows the game\'s view', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterChase } = await import('/core3d/actor/characters/CharacterChase.js')
  const camera = new THREE.PerspectiveCamera()
  new CharacterChase(new Character(), { mesh: new THREE.Object3D(), clip: null }, { camera, height: 6, distance: 9 })
  assert.deepEqual(camera.position.toArray(), [0, 6, 9])
})

test('a ranged wall hit leaves a decal, while a target hit or a miss does not', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const wall = new THREE.Mesh(new THREE.BoxGeometry(.5, 3, 3))
  wall.position.set(3, 1.5, 0)
  const solids = [wall]
  const { impactAt, ...queries } = worldQueries(solids)
  const body = new Character({ reach: 10, ...queries })
  const model = new CharacterModel(body, { ...figure(), impactAt })
  const scene = new THREE.Scene()
  scene.add(wall, model.mesh)
  t.after(() => model.end())
  const decals = () => scene.children.filter(mesh => mesh.isMesh && mesh !== wall)
  assert.equal('impactAt' in body, false, 'the body has no query returning 3D intersections')
  body.attack()
  body.update(.5)
  await model.strike()
  assert.equal(decals().length, 1)
  assert.ok(decals()[0].geometry.attributes.position.count > 0, 'a real mark is projected on the wall')
  decals()[0].geometry.computeBoundingBox()
  assert.ok(Math.abs(decals()[0].geometry.boundingBox.min.x - 2.75) < 1e-6, 'the mark lies on the hit face')
  const target = new Character({ x: 1 })
  body.targets = [target]
  body.attack()
  body.update(.5)
  await model.strike()
  assert.equal(target.hitsTaken, 1)
  assert.equal(decals().length, 1, 'a nearer target shields the wall from the decal')
  const lastImpact = model.ricochet.mesh.position.clone()
  solids.pop()
  body.targets = []
  body.attack()
  body.update(.5)
  await model.strike()
  assert.equal(decals().length, 1)
  assert.ok(model.ricochet.mesh.position.equals(lastImpact), 'a miss adds no impact in empty air')
})

test('a shot awaiting its effects cannot add particles or decals after its view ends', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const wall = new THREE.Mesh(new THREE.BoxGeometry(.5, 3, 3))
  wall.position.set(3, 1.5, 0)
  const { impactAt, ...queries } = worldQueries([wall])
  const body = new Character({ reach: 10, ...queries })
  const model = new CharacterModel(body, { ...figure(), impactAt })
  const scene = new THREE.Scene()
  scene.add(wall, model.mesh)
  body.attack()
  body.update(.5)
  const pending = model.strike()
  model.end()
  await pending
  assert.equal(scene.children.length, 2)
  assert.ok(scene.children.includes(wall) && scene.children.includes(model.mesh))
})

test('ending a view disposes owned particle resources, even those not yet added to the scene, only once', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { default: Particles, Flame } = await import('/core3d/Particles.js')
  const model = new CharacterModel(new Character(), figure())
  model.ricochet = new Particles({ num: 1 })
  model.flame = new Flame({ num: 1 })
  const scene = new THREE.Scene()
  scene.add(model.mesh, model.ricochet.mesh)
  const disposed = { geometry: 0, material: 0, texture: 0 }
  for (const effect of [model.ricochet, model.flame]) {
    effect.mesh.geometry.addEventListener('dispose', () => disposed.geometry++)
    effect.mesh.material.addEventListener('dispose', () => disposed.material++)
    effect.mesh.material.map.addEventListener('dispose', () => disposed.texture++)
  }
  model.end()
  model.end()
  assert.deepEqual(disposed, { geometry: 2, material: 2, texture: 2 })
  assert.equal(model.ricochet.mesh.parent, null)
  assert.equal(scene.children.length, 1)
})

test('a flame finishing its import after teardown creates no effect resources', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const model = new CharacterModel(new Character(), { ...figure(), flame: {} })
  model.end()
  await import('/core3d/Particles.js')
  assert.equal(model.flame, undefined)
})

test('a dead model with no death clip falls on its side, unless it is intact, as a gun whose crew has fallen', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, modelSize } = await import('/core3d/actor/characters/CharacterModel.js')
  const tilt = deathPose => {
    const mesh = new THREE.Group()
    mesh.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1)))
    const body = new Character({ size: modelSize(mesh) })
    const model = new CharacterModel(body, { mesh, deathPose })
    body.takeHit(1000)
    for (let frame = 0; frame < 60; frame++) {
      body.update(1 / 30)
      model.update(1 / 30)
    }
    return model.mesh.rotation.z
  }
  assert.ok(tilt(null) > 1)
  assert.equal(tilt('intact'), 0)
})

test('a model that dies riding a raised parent, as a train, lies on its floor and does not sink by the parent\'s height', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, modelSize } = await import('/core3d/actor/characters/CharacterModel.js')
  const train = new THREE.Group()
  train.position.y = 12
  train.updateMatrixWorld(true)
  const mesh = new THREE.Group()
  mesh.add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1)))
  const floor = .9
  const body = new Character({ size: modelSize(mesh), groundAt: () => floor })
  const model = new CharacterModel(body, { mesh })
  train.add(model.mesh)
  body.takeHit(1000)
  for (let frame = 0; frame < 60; frame++) {
    body.update(1 / 30)
    model.update(1 / 30)
  }
  const lowest = new THREE.Box3().setFromObject(model.mesh).min.y
  assert.ok(Math.abs(lowest - (train.position.y + floor)) < .01, `lies at ${lowest}`)
})

test('a shot of a model riding a moved parent, as a train, flashes at its muzzle, not as far off as the parent is', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const body = new Character({ reach: 40 })
  const model = new CharacterModel(body, figure())
  const train = new THREE.Group()
  train.position.set(5, 12, -300)
  train.rotation.y = Math.PI / 2
  new THREE.Scene().add(train.add(model.mesh))
  const muzzle = new THREE.Object3D()
  muzzle.position.set(0, 1, .5)
  model.mesh.add(muzzle)
  train.updateMatrixWorld(true)
  model.anim = { muzzle, update() {} }
  body.shotsFired++
  model.flashMuzzle(1 / 30)
  const { mesh: flash } = model.muzzleFlash
  flash.updateMatrixWorld()
  const seen = flash.getWorldPosition(new THREE.Vector3()), at = muzzle.getWorldPosition(new THREE.Vector3())
  assert.ok(seen.distanceTo(at) < 1e-6, `${seen.distanceTo(at).toFixed(2)} m from the muzzle`)
})

test('a flamethrower riding a moved parent, as a train, burns from its muzzle along its barrel', async t => {
  createPageElements()
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { Flame } = await import('/core3d/Particles.js')
  const body = new Character({ actions: { attack: 1 } })
  const model = new CharacterModel(body, figure())
  const train = new THREE.Group()
  train.position.set(5, 12, -300)
  train.rotation.y = Math.PI / 2
  new THREE.Scene().add(train.add(model.mesh))
  const gun = new THREE.Object3D(), muzzle = new THREE.Object3D()
  gun.rotation.x = .3
  muzzle.position.set(0, 1, .5)
  model.mesh.add(gun.add(muzzle))
  train.updateMatrixWorld(true)
  Object.assign(model, { flame: new Flame({ num: 1 }), flameKind: { weaponMuzzle: true },
    anim: { muzzle, twoHandedWeapon: gun, update() {} } })
  body.attack('attack')
  model.burn(1 / 30, 0)
  const { mesh: flame } = model.flame
  flame.updateMatrixWorld()
  assert.ok(flame.getWorldPosition(new THREE.Vector3()).distanceTo(muzzle.getWorldPosition(new THREE.Vector3())) < 1e-6, 'at the muzzle')
  assert.ok(flame.getWorldQuaternion(new THREE.Quaternion()).angleTo(gun.getWorldQuaternion(new THREE.Quaternion())) < 1e-6, 'along the barrel')
})

test('held fire with a clip shorter than the blend repeats it as one loop, never blending back to standing between shots', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel, clipLengths, modelSize } = await import('/core3d/actor/characters/CharacterModel.js')
  const { mesh, animDict } = figure()
  mesh.userData.animations.push(new THREE.AnimationClip('Burst', .2, []))
  const actions = clipLengths(mesh.userData.animations, { ...animDict, attack: 'Burst' })
  const body = new Character({ size: modelSize(mesh), actions })
  const model = new CharacterModel(body, { mesh, animDict: { ...animDict, attack: 'Burst' } })
  model.update(0)
  const weights = []
  for (let frame = 0; frame < 60; frame++) {
    body.attack()
    body.update(1 / 60)
    model.update(1 / 60)
    if (body.swing) weights.push(model.actions.attack.getEffectiveWeight())
  }
  assert.ok(weights.length > 50)
  assert.ok(weights.slice(20).every(weight => weight === 1), 'once firing, the burst is all there is')
  assert.equal(model.actions.idle.isRunning(), false)
})

test('steps sound on the ground the character walks, each recording of it in the project', async t => {
  createPageElements()
  const { existsSync } = await import('node:fs')
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  for (const ground of ['gravel', 'snow']) {
    const model = new CharacterModel(new Character(), { ...figure(), ground })
    t.after(() => model.end())
    const files = [model.stepSound.file, ...model.stepSound.options.variants]
    assert.equal(new Set(files).size, files.length)
    for (const file of files) {
      assert.match(file, new RegExp(`^footstep-${ground}-`))
      assert.ok(existsSync(`assets/sounds/${file}`), file)
    }
  }
  const usual = new CharacterModel(new Character(), figure())
  t.after(() => usual.end())
  assert.match(usual.stepSound.file, /^footstep-gravel-/)
})

test('a rifleman\'s shot flashes small at the muzzle of the gun in his hands, along its barrel; a blow does not', async() => {
  createPageElements()
  const { default: Character } = await import('/core/gameplay/bodies/characters/Character.js')
  const { default: CharacterModel } = await import('/core3d/actor/characters/CharacterModel.js')
  const { barrelFlashes } = await import('/core3d/actor/BarrelFlash.js')
  const body = new Character({ reach: 40 })
  const model = new CharacterModel(body, figure())
  const scene = new THREE.Scene().add(model.mesh)
  // the gun's barrel points along its +z, here turned to the world's +x
  const rifle = new THREE.Object3D(), muzzle = new THREE.Object3D()
  rifle.rotation.y = Math.PI / 2
  muzzle.position.z = 1
  scene.add(rifle.add(muzzle))
  model.anim = { muzzle, update() {} }
  body.shotsFired++
  model.flashMuzzle(1 / 30)
  const { muzzleFlash: flash } = model
  assert.equal(flash.reach, barrelFlashes.smallArm.reach, 'a small arm\'s flash')
  assert.ok(flash.mesh.visible && flash.mesh.position.distanceTo(new THREE.Vector3(1, 0, 0)) < 1e-9)
  flash.mesh.updateMatrixWorld()
  const spark = flash.mesh.localToWorld(new THREE.Vector3().fromBufferAttribute(flash.mesh.geometry.attributes.position, 0))
  assert.ok(spark.x > 1, 'its fire leaves along the barrel')
  model.seen.shots = body.shotsFired
  model.flashMuzzle(1)
  body.reach = 1
  body.shotsFired++
  model.flashMuzzle(1 / 30)
  assert.equal(flash.mesh.visible, false, 'a blow shows no flash')
})

test('a pistol muzzle is the end of its barrel, at the top of the gun, and points along it', async() => {
  const { readFile } = await import('node:fs/promises')
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const { muzzleOf } = await import('/core3d/actor/Animator.js')
  const { luger, revolver } = await import('/core3d/actor/weaponModels.js')
  for (const gun of [luger, revolver]) {
    const file = await readFile(`assets/models/${gun.file}`)
    const pistol = new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
    const muzzle = muzzleOf(pistol, gun)
    pistol.updateMatrixWorld(true)
    const at = muzzle.getWorldPosition(new THREE.Vector3()), way = muzzle.getWorldDirection(new THREE.Vector3())
    // the barrel's last ring of the model, measured on it: far along y, beside the top edge, not the grip below
    const ring = []
    pistol.traverse(part => {
      if (!part.isMesh) return
      const points = part.geometry.attributes.position
      for (let i = 0; i < points.count; i++) {
        const point = new THREE.Vector3().fromBufferAttribute(points, i).applyMatrix4(part.matrixWorld)
        if (point.y > at.y - 10) ring.push(point)
      }
    })
    const middle = ring.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(ring.length)
    assert.ok(Math.hypot(at.x - middle.x, at.z - middle.z) < 6, `the muzzle of ${gun.file} stands in the mouth of the barrel`)
    assert.ok(way.distanceTo(new THREE.Vector3(0, 1, 0)) < 1e-9, 'it points out along the barrel')
  }
})

test('a shot leaves when the gun recoils in the firing clip, once a pistol is raised into the aim', async() => {
  const { shotMoments } = await import('/core3d/actor/characters/CharacterModel.js')
  const moments = shotMoments([await motionClip('Firing Rifle'), await motionClip('Shooting')], { attack: 'Firing Rifle', attack2: 'Shooting' })
  // the rifle, already aimed, recoils at a fifth of a second of its 1.13
  assert.ok(Math.abs(moments.attack - .2) < .04, moments.attack)
  // the pistol is raised first, its hand flicking up by .27 s, and fires once the arm rests in the aim
  assert.ok(moments.attack2 > .4 && moments.attack2 < .55, moments.attack2)
})

test('a rifleman holds his aim before he fires, as long as the blend into the clip and a moment more, and fires as often', async() => {
  const { aimedAnimations, shotMoments } = await import('/core3d/actor/characters/CharacterModel.js')
  const clip = await motionClip('Firing Rifle')
  const animDict = { attack: 'Firing Rifle' }
  const [held] = aimedAnimations([clip], animDict)
  assert.equal(held.duration, clip.duration)
  const shot = shotMoments([held], animDict).attack
  assert.ok(shot >= .5 - 1e-6, shot)
  const hand = clip => clip.tracks.find(track => /RightHand\.quaternion$/.test(track.name)).createInterpolant()
  const pose = (clip, time) => new THREE.Quaternion().fromArray(hand(clip).evaluate(time))
  // still on the aim until the shot, which jerks the hand as it did
  assert.ok(pose(held, 0).angleTo(pose(held, shot - .2)) < 1e-6)
  assert.ok(pose(held, shot).angleTo(pose(clip, shotMoments([clip], animDict).attack)) < 1e-3)
})
