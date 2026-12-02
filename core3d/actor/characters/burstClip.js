import * as THREE from 'three'

/**
 * The clip a figure fires a burst of a machine gun by, standing as it stands with it, which Mixamo has none of: its
 * stance, `Machine Gun Idle`, held still, shaken along the gun by each recoil, which drives the gun back, while the
 * gunner pushes it forward against it (owner, 2026-12-02): the hands give most, the back bends under them, the head
 * nods, the hips hardly move. It loops while the burst lasts and fires at its first kick, as the gun is already where it fires
 * from.
 */
export const burstName = 'Machine Gun Burst'
const stanceName = 'Machine Gun Idle'

/**
 * Seconds from one kick to the next, two shots of an MG 42, whose every other shot falls on a kick; the gun fires
 * faster, but a frame shows no more.
 */
const kickEvery = .1
/** Seconds into the clip when its first kick is strongest, when its first shot leaves, as its flash shows. */
export const firstKick = .033
/**
 * Each kick, as when in it and how far, of the strongest: the recoil drives the gun back, then the gunner's push brings
 * it forward a little past where it was, and it settles.
 */
const phases = [[0, 0], [firstKick, 1], [.066, -.4], [kickEvery, 0]]
/** Each kick of the clip as a share of the strongest, so that the burst does not tick evenly. */
const kicks = [1, .6, .9, .7, 1, .65]
/**
 * The strongest kick, as Mixamo's crouched burst moves a body (owner, 2026-12-02): the turns of the bones, in degrees
 * about each one's own axes, that bend the back so that the neck goes 1 cm straight back, nod the head 1° and take
 * both hands 2 cm back along the gun, as solved on the stance of Jela; any figure of a Mixamo rig moves alike.
 */
const kick = { Spine: [-.37, 0, .43], Spine1: [-.37, 0, .43], Spine2: [-.37, 0, .43], Neck: [.5, -.18, -.47],
  RightArm: [-.39, .05, 5.12], RightForeArm: [.21, 0, -3], LeftArm: [2.03, 1.2, .35], LeftForeArm: [1.47, 0, -.28] }
/** How far the strongest kick takes the hips back, in centimetres: they hardly give, the back bends above them. */
const hipsBack = .2
/**
 * The share of `kick` the clip shakes by, so that the gun swings some 20 mm back and forth in the burst, nearer the 11
 * mm of Mixamo's crouched burst (owner, 2026-12-02).
 */
const strength = .75

const degree = Math.PI / 180
const tilt = new THREE.Euler()

/** `pose`, a bone's quaternion as an array, turned about its own axes by `turns` in degrees, each times `share`. */
const turned = (pose, [x, y, z], share) => new THREE.Quaternion().fromArray(pose)
  .multiply(new THREE.Quaternion().setFromEuler(tilt.set(x * share * degree, y * share * degree, z * share * degree)))
  .toArray()

/** `pose`, the hips' position as an array, `back` centimetres back, as the figure faces +z. */
const moved = ([x, y, z], back) => [x, y, z - back]

/** A track of `name` whose value is `pose` at rest and `kicked(pose, share)` through each kick. */
function shaken(track, pose, kicked) {
  const keys = kicks.flatMap((force, i) => phases.slice(0, -1).map(([at, share]) => [i * kickEvery + at,
    share ? kicked(pose, force * share * strength) : pose]))
  keys.push([kicks.length * kickEvery, pose])
  return new track.constructor(track.name, keys.map(([time]) => time), keys.flatMap(([, value]) => value))
}

/** The burst of `stance`, the clip a figure stands with its machine gun by. */
export function burstOf(stance) {
  const duration = kicks.length * kickEvery
  const tracks = stance.tracks.map(track => {
    const pose = Array.from(track.createInterpolant().evaluate(0))
    const [, bone, property] = track.name.match(/mixamorig(\w+)\.(\w+)$/) ?? []
    if (property === 'quaternion' && kick[bone]) return shaken(track, pose, (rest, share) => turned(rest, kick[bone], share))
    if (bone === 'Hips' && property === 'position') return shaken(track, pose, (rest, share) => moved(rest, share * hipsBack))
    return new track.constructor(track.name, [0, duration], [...pose, ...pose])
  })
  return new THREE.AnimationClip(burstName, duration, tracks)
}

/** The clips a model's motions name that are made of others, each the clip it is made of. */
export const sourceOf = name => name === burstName ? stanceName : name

/** `clips` with the ones made of them that `names` name. */
export const withMadeClips = (clips, names) => !names.includes(burstName) ? clips
  : [...clips, burstOf(clips.find(clip => clip.name === stanceName))]
