import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/** Train, once the models of every car are loaded from their files. */
async function loadedTrain(t) {
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Train, models } = await import('/core3d/actor/derived/Train.js')
  await requestModels(models)
  return Train
}

test('the BR 52 leads its train, its tender under its cab as in the model they were cut from, the wagons behind', async t => {
  const Train = await loadedTrain(t)
  const train = new Train()
  train.mesh.updateMatrixWorld(true)
  const [br52, tender, wagon] = train.mesh.children.map(car => new THREE.Box3().setFromObject(car, true))
  assert.ok(Math.abs(tender.min.z - br52.max.z + .74) < .01, `the tender ${(br52.max.z - tender.min.z).toFixed(2)} m under the cab`)
  assert.ok(Math.abs(wagon.min.z - tender.max.z) < .01, 'the wagons buffer to buffer behind it')
  // the locomotive at its height, and the tender at its scale, both as wide as the track's loading gauge allows
  assert.ok(Math.abs(br52.max.y - br52.min.y - 4.55) < .01)
  for (const car of [br52, tender]) assert.ok(Math.abs(car.max.x - car.min.x - 3.15) < .1, `${car.max.x - car.min.x} m wide`)
})

test('the armoured wagon buffers up to the armoured tender, the gun of its front turret over the tender', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['br57-armored-tender', 'armored-wagon'])
  train.mesh.updateMatrixWorld(true)
  // the buffers are the ends of what lies below half the car's height, the gun above it
  const ends = car => {
    const box = new THREE.Box3().setFromObject(car, true)
    const low = []
    car.traverse(part => {
      if (!part.isMesh) return
      const place = part.geometry.attributes.position
      for (let i = 0; i < place.count; i++) {
        const point = new THREE.Vector3().fromBufferAttribute(place, i).applyMatrix4(part.matrixWorld)
        if (point.y < box.min.y + (box.max.y - box.min.y) * .45) low.push(point.z)
      }
    })
    return { min: Math.min(...low), max: Math.max(...low), reach: box.min.z }
  }
  const [tender, wagon] = train.mesh.children.map(ends)
  assert.ok(Math.abs(wagon.min - tender.max) < .05, `${(wagon.min - tender.max).toFixed(2)} m between the buffers`)
  assert.ok(wagon.reach < tender.max - .5, 'the gun over the tender')
})

test('a freight wagon is never an engine nor narrow-gauge, so a freight train has one locomotive and one gauge', async() => {
  const { railwayCars, wagons } = await import('/core3d/actor/derived/Train.js')
  assert.ok(wagons.length > 0)
  assert.ok(wagons.every(kind => !railwayCars[kind].engine && !railwayCars[kind].narrow))
})

test('the vents of the light wooden wagon stand on its roof, none hangs over it', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['narrow-boxcar'])
  train.mesh.updateMatrixWorld(true)
  const meshes = []
  train.mesh.traverse(part => part.isMesh && meshes.push(part))
  const ridge = new THREE.Box3().setFromObject(meshes.find(part => part.material.name === 'Walls')).max.y
  const above = meshes.flatMap(part => {
    const place = part.geometry.attributes.position
    return Array.from({ length: place.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(place, i).applyMatrix4(part.matrixWorld).y)
  }).filter(y => y > ridge + .001)
  assert.ok(above.length > 0, 'vents above the ridge')
  assert.ok(Math.min(...above) - ridge < .02, `their lowest point ${(Math.min(...above) - ridge).toFixed(3)} m over the ridge`)
})

test('the narrow-gauge engine carries a red star on its smokebox door, ahead, as part of the engine', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['narrow-locomotive', 'narrow-flatcar'])
  train.mesh.updateMatrixWorld(true)
  const [engine] = train.mesh.children
  assert.equal(train.mesh.children.length, 2, 'one child for each car')
  let star
  engine.traverse(part => {
    if (part.geometry?.type === 'ShapeGeometry') star = part
  })
  const box = new THREE.Box3().setFromObject(engine, true)
  const at = star.getWorldPosition(new THREE.Vector3())
  assert.ok(Math.abs(at.x - (box.min.x + box.max.x) / 2) < .01, 'in the middle of its width')
  assert.ok(at.z > box.min.z && at.z < box.min.z + .5, 'at its front')
  assert.ok(at.y - box.min.y > 1.2 && at.y - box.min.y < 2.2, 'on the boiler')
  assert.ok(new THREE.Vector3(0, 0, 1).transformDirection(star.matrixWorld).z < -.99, 'facing ahead')
  assert.ok(Math.abs(new THREE.Box3().setFromObject(star).getSize(new THREE.Vector3()).y - .54) < .02, 'about half a metre tall, as on the photograph')
  // the door behind it, a ray from its middle backwards finds the engine's surface right there
  const behind = new THREE.Raycaster(at, new THREE.Vector3(0, 0, 1).transformDirection(engine.matrixWorld))
  const [door] = behind.intersectObject(engine, true).filter(hit => hit.object !== star)
  assert.ok(door && door.distance < .02, `on the door, ${door?.distance.toFixed(3)} m before it`)
})

test('an armoured car fires each gun from the mouth of its barrel, along it, out of the car', async t => {
  const Train = await loadedTrain(t)
  for (const kind of ['armored-wagon', 'panzerjaeger-triebwagen-51', 'soviet-gun-wagon']) {
    const train = new Train([kind])
    assert.deepEqual(train.acts, ['attack'], kind)
    train.act('attack')
    train.update(0)
    const car = new THREE.Box3().setFromObject(train.mesh.children[0], true)
    for (const flash of train.flashes) {
      const { position } = flash.mesh, way = new THREE.Vector3(0, 0, 1).applyQuaternion(flash.mesh.quaternion)
      assert.ok(flash.mesh.visible, kind)
      assert.ok(car.containsPoint(position) && position.y > (car.min.y + car.max.y) / 2, `${kind}: on the car, up on a turret`)
      assert.ok(way.dot(position.clone().setY(0)) > 0, `${kind}: out of the car`)
    }
  }
  assert.equal(new Train(['boxcar']).acts, undefined, 'a wagon without guns does not fire')
})

test('the guns of an armoured car follow their turrets: turned, a gun fires another way, from its muzzle', async t => {
  const Train = await loadedTrain(t)
  const { turretsOf } = await import('/catalog/turretKeys.js')
  const fired = train => {
    train.act('attack')
    train.update(0)
    return train.flashes.map(({ mesh }) => ({ at: mesh.position.clone(), way: new THREE.Vector3(0, 0, 1).applyQuaternion(mesh.quaternion) }))
  }
  for (const kind of ['armored-wagon', 'panzerjaeger-triebwagen-51', 'soviet-gun-wagon']) {
    const train = new Train([kind])
    const turrets = turretsOf(train.mesh)
    assert.equal(turrets.length, 2, `${kind}: two turrets`)
    assert.ok(turrets.every(([, gun]) => gun && gun.userData.elevation), `${kind}: each with a gun that elevates`)
    const before = fired(train)
    assert.equal(before.length, 2, `${kind}: a flash for each gun`)
    for (const [turret] of turrets) turret.rotateY(Math.PI / 2)
    const after = fired(train)
    after.forEach((shot, i) => {
      assert.ok(shot.way.dot(before[i].way) < .3, `${kind}: the turned turret fires across its old way`)
      assert.ok(shot.at.distanceTo(before[i].at) > .1, `${kind}: from its muzzle, now elsewhere`)
    })
  }
})

test('the BR 57 keeps ten wheels rolling about their shafts after its hull is simplified', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['br57-armored'])
  train.mesh.updateMatrixWorld(true)
  const [engine] = train.mesh.children
  const wheels = []
  engine.traverse(part => part.userData.radius && wheels.push(part))
  assert.equal(wheels.length, 10)
  const rest = wheels.map(part => ({ rotation: part.quaternion.clone(), shaft: part.getWorldPosition(new THREE.Vector3()),
    radius: part.userData.radius * part.getWorldScale(new THREE.Vector3()).y }))
  train.drive(.1)
  train.mesh.updateMatrixWorld(true)
  wheels.forEach((part, i) => {
    assert.ok(Math.abs(part.quaternion.angleTo(rest[i].rotation) - .1 / rest[i].radius) < 1e-6)
    assert.ok(part.getWorldPosition(new THREE.Vector3()).distanceTo(rest[i].shaft) < 1e-8)
  })
})

test('the narrow-gauge engine turns its wheels and moves its coupling rods as the train runs, and stands still when it stands', async t => {
  const Train = await loadedTrain(t)
  const train = new Train(['narrow-locomotive', 'narrow-flatcar'])
  const wheels = []
  const rods = []
  train.mesh.traverse(part => {
    if (part.userData.radius) wheels.push(part)
    if (part.userData.crank) rods.push({ part, rest: part.position.clone() })
  })
  assert.equal(wheels.length, 8, 'four axles of two wheels')
  assert.equal(rods.length, 4, 'two rods on each side')
  assert.deepEqual(train.states, ['idle', 'move'])
  train.update(1)
  assert.equal(train.travelled, 0, 'idle, it does not run')
  const turn = wheel => wheel.quaternion.angleTo(new THREE.Quaternion())
  assert.ok(wheels.every(wheel => turn(wheel) === 0))
  train.drive(.5)
  const [{ userData: { radius } }] = wheels
  assert.ok(wheels.every(wheel => Math.abs(turn(wheel) - .5 / radius) < 1e-6), 'by the distance over the radius')
  assert.ok(rods.every(({ part, rest }) => part.position.distanceTo(rest) > .01), 'the rods have moved with them')
  const placed = rods.map(({ part }) => part.position.clone())
  train.drive(.5)
  assert.ok(rods.every(({ part }, i) => part.position.equals(placed[i])), 'and stand still with the train')
  // each wheel's outermost points are its crank pin; the rod of its side is on it, whatever the wheel's angle
  const pinOf = wheel => {
    const points = []
    wheel.traverse(mesh => {
      const place = mesh.geometry?.attributes.position
      for (let i = 0; i < (place?.count ?? 0); i++) points.push(new THREE.Vector3().fromBufferAttribute(place, i).applyMatrix4(mesh.matrixWorld))
    })
    const out = Math.max(...points.map(({ x }) => Math.abs(x)))
    const pin = points.filter(({ x }) => Math.abs(x) > out - .001)
    return pin.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(pin.length)
  }
  for (const distance of [.5, 1.3, 2.6]) {
    train.drive(distance)
    train.mesh.updateMatrixWorld(true)
    const boxes = rods.map(({ part }) => new THREE.Box3().setFromObject(part))
    for (const wheel of wheels) {
      const pin = pinOf(wheel)
      const carrying = boxes.filter(box => Math.sign(box.min.x) === Math.sign(pin.x) && pin.z > box.min.z && pin.z < box.max.z
        && Math.abs(pin.y - (box.min.y + box.max.y) / 2) < .01)
      assert.equal(carrying.length, 1, `${wheel.name} at ${distance} m: one rod stands on its pin`)
    }
  }
  train.setState('move')
  train.update(.1)
  assert.ok(train.travelled > .5, 'moving, it runs')
  assert.equal(new Train(['narrow-flatcar']).states, undefined, 'a wagon has no wheels that turn')
})
