/**
 * Whether the clips of each GLB play as the clips of its old version: the same clips and tracks, of the same length,
 * every track at every old key within a hair of its old value, read the way three.js plays it.
 *
 * node --import ./tests/unit/setup/register.js scripts/clip-compare.mjs OLD_ROOT model.glb...
 * OLD_ROOT holds the old versions at the same paths; a line starting with DIFF names what moved.
 */
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// a turn of a fifth of a degree, which moves a hand at the end of an arm by a few millimetres; a hundredth of a unit
// of a bone's place or scale, as a tenth of a millimetre in a skeleton measured in centimetres
const TURN = .2 * Math.PI / 180, NEAR = .01

const clipsOf = async path => {
  const bytes = await readFile(path)
  const { animations } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  return animations
}

/** The value of `track` at `time`, as its interpolant gives it. */
const valueAt = (track, time) => [...track.createInterpolant().evaluate(time)]

/** How far apart two values of `track` are: for a rotation, the angle between them. */
function apart(track, x, y) {
  if (!track.name.endsWith('.quaternion')) return Math.max(...x.map((value, i) => Math.abs(value - y[i])))
  const dot = Math.abs(x.reduce((sum, value, i) => sum + value * y[i], 0))
  return 2 * Math.acos(Math.min(1, dot))
}

function compare(a, b) {
  if (a.length !== b.length) return `clips ${a.length} -> ${b.length}`
  for (const [c, clip] of a.entries()) {
    const other = b[c]
    if (clip.name !== other.name || Math.abs(clip.duration - other.duration) > 1e-6) return `clip ${clip.name}`
    if (clip.tracks.length !== other.tracks.length) return `tracks of ${clip.name}: ${clip.tracks.length} -> ${other.tracks.length}`
    for (const track of clip.tracks) {
      const now = other.tracks.find(t => t.name === track.name)
      if (!now) return `${track.name} gone`
      const limit = track.name.endsWith('.quaternion') ? TURN : NEAR
      const moved = [...track.times].find(time => apart(track, valueAt(track, time), valueAt(now, time)) > limit)
      if (moved !== undefined) return `${track.name} at ${moved}`
    }
  }
  return ''
}

const [root, ...files] = process.argv.slice(2)
for (const file of files) {
  const difference = await Promise.all([clipsOf(`${root}/${file}`), clipsOf(file)])
    .then(([a, b]) => compare(a, b), error => error.message)
  console.log(difference ? `DIFF ${file}: ${difference}` : `same ${file}`)
}
