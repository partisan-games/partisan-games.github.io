import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { burstName, firstKick, sourceOf, withMadeClips } from '/core3d/actor/characters/burstClip.js'
import { aimedAnimations, shotMoments } from '/core3d/actor/characters/CharacterModel.js'

const stance = async() => {
  const file = await readFile('assets/models/character/soldier/animations/Machine Gun Idle.fbx')
  const [clip] = new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '').animations
  return Object.assign(clip, { name: 'Machine Gun Idle' })
}

test('a standing machine gun burst is the stance shaken back and forth by the recoil, firing at its first kick in a loop', async() => {
  assert.equal(sourceOf(burstName), 'Machine Gun Idle', 'it loads the stance it is made of')
  const clips = withMadeClips([await stance()], ['Machine Gun Idle', burstName])
  const burst = clips.find(clip => clip.name === burstName)
  const value = (name, time) => burst.tracks.find(each => each.name.endsWith(name)).createInterpolant().evaluate(time)
  const angle = (name, time) => new THREE.Quaternion().fromArray(value(`${name}.quaternion`, time))
  const kick = name => angle(name, .033).angleTo(angle(name, 0))
  // the arms give to the recoil and the body a little, back along the gun, then come forward against it
  assert.ok(kick('RightArm') > 0 && kick('LeftForeArm') > 0)
  assert.ok(angle('RightArm', .1).angleTo(angle('RightArm', 0)) < 1e-6)
  const hips = time => value('Hips.position', time)[2]
  assert.ok(hips(.033) < hips(0) && hips(.066) > hips(0))
  // the back bends above the hips, the neck nods the head
  assert.ok(kick('Spine2') > 0 && kick('Neck') > 0)
  // no hold in the aim, which would pause each loop
  const animDict = { attack: burstName }
  assert.equal(aimedAnimations(clips, animDict).find(clip => clip.name === burstName), burst)
  assert.equal(shotMoments(clips, animDict).attack, firstKick, 'its first shot at its first kick')
})
