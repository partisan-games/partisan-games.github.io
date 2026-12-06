// Turns Mixamo motion files (FBX) into GLB files of the same clips, a seventh of the size, beside them: each clip as the
// game read it from the FBX, its hips moved as on the rig of the shared motions, on bare nodes named as its
// bones, without the skin. It reads every GLB back and stops at the first number that differs from the FBX.
// Usage: node --import ./tests/unit/setup/register.js scripts/fbx-motions-glb.js <folder> [name...]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { scaleHips } from '/core3d/loaders.js'
import { motionHips } from '/core3d/actor/derived/ww2/partisanFigure.js'

const [folder, ...chosen] = process.argv.slice(2)
const names = chosen.length ? chosen
  : readdirSync(folder).filter(file => file.endsWith('.fbx')).map(file => file.slice(0, -'.fbx'.length))

const arrayBuffer = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)

/**
 * The first clip of a motion file, its hips moved as on the rig of the shared motions: one saved in metres, or on a
 * character of other height, has them as much nearer as its own hips stand lower.
 */
const fbxClip = name => {
  const motion = new FBXLoader().parse(arrayBuffer(readFileSync(`${folder}/${name}.fbx`)), '')
  return scaleHips([motion.animations[0]], motionHips / motion.getObjectByName('mixamorigHips').position.y)[0]
}

/** A GLB of `clip` alone, on a node for each bone its tracks move. */
const glbOf = async clip => {
  const root = new THREE.Object3D()
  for (const bone of new Set(clip.tracks.map(({ name }) => THREE.PropertyBinding.parseTrackName(name).nodeName)))
    root.add(Object.assign(new THREE.Object3D(), { name: bone }))
  return new Uint8Array(await new GLTFExporter().parseAsync(root, { binary: true, animations: [clip] }))
}

const same = (a, b) => a.length === b.length && a.every((value, i) => value === b[i])

/** What in the clip read back from the GLB differs from the FBX one, or null. */
const difference = (fbx, glb) => {
  if (Math.abs(fbx.duration - glb.duration) > 1e-6) return `duration ${fbx.duration} → ${glb.duration}`
  if (fbx.tracks.length !== glb.tracks.length) return `${fbx.tracks.length} tracks → ${glb.tracks.length}`
  for (const track of fbx.tracks) {
    const other = glb.tracks.find(({ name }) => name === track.name)
    if (!other) return `no track ${track.name}`
    if (other.constructor !== track.constructor || other.getInterpolation() !== track.getInterpolation())
      return `${track.name} is another kind`
    if (!same(track.times, other.times)) return `${track.name} times`
    if (!same(track.values, other.values)) return `${track.name} values`
  }
  return null
}

let before = 0, after = 0
for (const name of names) {
  const clip = fbxClip(name)
  const glb = await glbOf(clip)
  const [read] = (await new GLTFLoader().parseAsync(arrayBuffer(glb), '')).animations
  const differs = difference(clip, read)
  if (differs) throw new Error(`${name}: ${differs}`)
  writeFileSync(`${folder}/${name}.glb`, glb)
  before += readFileSync(`${folder}/${name}.fbx`).length
  after += glb.length
}
console.log(`${names.length} motions: ${(before / 1048576).toFixed(1)} MB of FBX → ${(after / 1048576).toFixed(1)} MB of GLB`)
