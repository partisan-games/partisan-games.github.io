import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { spreadTwist } from '/core3d/loaders.js'
import { zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { motionFilesFromDisk } from '../helpers/motions.js'

test('a forearm takes its share of its hand\'s twist about its length, and the hand stays where it was', () => {
  const twist = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 2.6)
  const bend = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .5)
  const hand = bend.clone().multiply(twist)
  const arm = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), .3)
  const track = (bone, q) => new THREE.QuaternionKeyframeTrack(`mixamorig${bone}.quaternion`, [0], q.toArray())
  const clip = new THREE.AnimationClip('Rifle Idle', 1, [track('LeftForeArm', arm), track('LeftHand', hand)])
  const [spread] = spreadTwist([clip], .5)
  const [newArm, newHand] = spread.tracks.map(({ values }) => new THREE.Quaternion().fromArray(values))
  assert.ok(arm.clone().multiply(hand).angleTo(newArm.clone().multiply(newHand)) < 1e-6, 'the hand turns as before')
  assert.ok(Math.abs(arm.angleTo(newArm) - 1.3) < 1e-6, `the forearm turns half the twist: ${arm.angleTo(newArm)}`)
  assert.deepEqual([...clip.tracks[0].values], [...new Float32Array(arm.toArray())], 'the loaded clip is not changed')
})

test('a forearm takes its share of the twist when its keys and its hand\'s are not the same', () => {
  const twist = angle => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle)
  const arm = new THREE.QuaternionKeyframeTrack('mixamorigLeftForeArm.quaternion', [0, 1], [...twist(0).toArray(), ...twist(0).toArray()])
  const hand = new THREE.QuaternionKeyframeTrack('mixamorigLeftHand.quaternion', [0, .5, 1],
    [...twist(0).toArray(), ...twist(2).toArray(), ...twist(0).toArray()])
  const [spread] = spreadTwist([new THREE.AnimationClip('Rifle Idle', 1, [arm, hand])], .5)
  const at = (track, time) => new THREE.Quaternion().fromArray(track.createInterpolant().evaluate(time))
  const [newArm, newHand] = spread.tracks
  assert.ok(Math.abs(at(newArm, .5).angleTo(twist(0)) - 1) < 1e-3, 'the forearm turns half the twist at its hand\'s key')
  assert.ok(at(newArm, .5).multiply(at(newHand, .5)).angleTo(twist(2)) < 1e-3, 'the hand turns as before')
})

test('Zora\'s left wrist, half turned round on her rifle, is not pinched thin', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', (url, onLoad) => {
    const texture = new THREE.Texture({ width: 64, height: 64 })
    queueMicrotask(() => onLoad?.(texture))
    return texture
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile(decodeURI(url.slice(1)))
    return new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  motionFilesFromDisk(t)
  const model = zora.models[0]
  await requestModels([model])
  const figure = loadedModel(model)
  const clip = figure.userData.animations.find(({ name }) => name === model.animDict.idle)
  new THREE.AnimationMixer(figure).clipAction(clip).play().getMixer().update(10 / 30)
  figure.updateMatrixWorld(true)
  const skin = figure.getObjectsByProperty('isSkinnedMesh', true)[0]
  const place = name => figure.getObjectByName(name).getWorldPosition(new THREE.Vector3())
  // how thick her arm is about the line of her forearm, on its length up to her wrist
  const elbow = place('mixamorigLeftForeArm'), wrist = place('mixamorigLeftHand')
  const axis = wrist.clone().sub(elbow).normalize()
  const length = wrist.distanceTo(elbow)
  const { position, skinIndex, skinWeight } = skin.geometry.attributes
  const arm = new Set(['mixamorigLeftForeArm', 'mixamorigLeftHand'].map(name => skin.skeleton.bones.findIndex(bone => bone.name === name)))
  const rings = { wrist: [], forearm: [] }
  for (let i = 0; i < position.count; i++) {
    let weight = 0
    for (let k = 0; k < 4; k++) if (arm.has(skinIndex.getComponent(i, k))) weight += skinWeight.getComponent(i, k)
    if (weight < .9) continue
    const point = skin.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(position, i)).applyMatrix4(skin.matrixWorld)
    const from = point.clone().sub(elbow)
    const on = from.dot(axis) / length
    const off = from.addScaledVector(axis, -from.dot(axis)).length()
    if (on > .9 && on < 1) rings.wrist.push(off)
    else if (on > .2 && on < .45) rings.forearm.push(off)
  }
  const mean = list => list.reduce((sum, value) => sum + value, 0) / list.length
  assert.ok(rings.wrist.length > 10 && rings.forearm.length > 10, 'her wrist and forearm are found')
  const ratio = mean(rings.wrist) / mean(rings.forearm)
  // her forearms thickened and her wrists not, twisted at the wrist alone it is .28 as thick; with the forearm taking
  // half the twist, .45
  assert.ok(ratio > .4, `her wrist is ${ratio.toFixed(2)} as thick as her forearm`)
})
