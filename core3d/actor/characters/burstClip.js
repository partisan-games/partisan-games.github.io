import * as THREE from 'three'
import { held } from './stillClip.js'

/** Seconds a kick takes to its strongest, one frame at 30 fps, unless a burst names its own (`rise`). */
const rise = .033

/**
 * Each kick of a burst, as a share of its strongest, so that the burst does not tick evenly; and how a kick goes, as
 * when in it and how far: the recoil drives the gun back, then the shooter's push brings it forward a little past where
 * it was, and it settles by the next.
 */
const kicks = [1, .6, .9, .7, 1, .65]
const phases = rise => [[0, 0], [rise, 1], [2 * rise, -.4]]

/** The back bent by a kick, the same in every burst: the neck goes back, the head nods some 1°. */
const bentBack = { Spine: [-.37, 0, .43], Spine1: [-.37, 0, .43], Spine2: [-.37, 0, .43], Neck: [.5, -.18, -.47] }

/**
 * An MG 42 from the hip: every other shot falls on a kick, as the gun fires faster than a frame shows; the hands go 2 cm
 * back along the gun at the strongest, the neck 1 cm, as solved on the stance of Jela, and the burst shakes by three
 * quarters of it, so the gun swings some 20 mm, nearer the 11 mm of Mixamo's crouched burst.
 */
const machineGunBurst = { stance: 'Machine Gun Idle', kickEvery: .1, hipsBack: .2, strength: .75, kick: { ...bentBack,
  RightArm: [-.39, .05, 5.12], RightForeArm: [.21, 0, -3], LeftArm: [2.03, 1.2, .35], LeftForeArm: [1.47, 0, -.28] } }

/**
 * The clips a figure fires a burst by standing as it stands with its gun, which Mixamo has none of, each made of its
 * stance held still and shaken along the gun by each recoil, the hands giving most, the back bending under them, the
 * hips hardly moving (owner, 2026-12-02). A burst loops while it lasts and fires at its first kick, as the gun is
 * already where it fires from. Each names its `stance`; `kickEvery`, the seconds from one kick to the next; `kick`, the
 * turns of the bones at the strongest kick, in degrees about each one's own axes, as solved on the stance; `hipsBack`,
 * how far the hips go back then, in centimetres; `strength`, the share of it the burst shakes by; and `sway`, if the
 * gun wanders aside as it fires, the turns of the bones that swing it at the strongest kick, each kick to the side of
 * its share in `sides`, negative to the other.
 */
const bursts = {
  'Machine Gun Burst': machineGunBurst,
  /**
   * Jela's MG 42 (owner, 2026-12-02): the same burst, her body shaken half as often as the gun's own burst shakes, each
   * kick as much slower, over two frames, as one frame from rest to its strongest showed no pose between them.
   */
  'Machine Gun Slow Burst': { ...machineGunBurst, kickEvery: 2 * machineGunBurst.kickEvery, rise: 2 * rise },
  /**
   * Mira's MP40 at her stance (owner, 2026-12-02): each shot a kick, at the gun's 525 shots a minute, lighter than a
   * machine gun's, the hands 1 cm back along the gun and the neck 0.7 cm, as solved on her stance; a pull of its trigger
   * fires as long as the clip lasts, six shots. Its muzzle wanders left and right as it fires (owner, 2026-12-02), the
   * back turning the gun some 2 cm aside at the first kick, and no further later in the burst.
   */
  'Woman Idle Burst': {
    stance: 'Woman Idle', kickEvery: 60 / 525, hipsBack: .1, strength: 1,
    kick: { ...bentBack, RightArm: [.88, .25, 2.37], RightForeArm: [-.01, 0, -.88], LeftArm: [1.01, 1.08, -.07],
      LeftForeArm: [-1.48, 0, -.89] },
    sway: { Spine1: [0, 1.2, 0], Spine2: [0, 1.2, 0] }, sides: [1, -.8, .7, -.8, .7, -.6],
  },
}

/** Seconds into the burst `name` when its first kick is strongest, when its first shot leaves, as its flash shows. */
export const firstKickOf = name => bursts[name].rise ?? rise

/** Whether `name` is a burst made of its stance, which fires from where the gun already is. */
export const isBurst = name => name in bursts

const degree = Math.PI / 180
const tilt = new THREE.Euler()

/** `turns` in degrees about a bone's own axes, each times `share`. */
const scaled = (turns = [0, 0, 0], share) => turns.map(turn => turn * share)

/** `pose`, a bone's quaternion as an array, turned about its own axes by `turns` in degrees. */
const turned = (pose, [x, y, z]) => new THREE.Quaternion().fromArray(pose)
  .multiply(new THREE.Quaternion().setFromEuler(tilt.set(x * degree, y * degree, z * degree))).toArray()

/** `pose`, the hips' position as an array, `back` centimetres back, as the figure faces +z. */
const moved = ([x, y, z], back) => [x, y, z - back]

/** The burst `name` of `bursts`, made of `stance`, the clip it names. */
export function burstOf(name, stance) {
  const { kickEvery, kick, hipsBack, strength, sway = {}, sides = [] } = bursts[name]
  const kicking = phases(firstKickOf(name))
  const duration = kicks.length * kickEvery
  /**
   * A track of `track`'s name whose value is `pose` at rest and `kicked(pose, share, aside)` through each kick, `aside`
   * its share of the sway.
   */
  const shaken = (track, pose, kicked) => {
    const keys = kicks.flatMap((force, i) => kicking.map(([at, share]) => [i * kickEvery + at,
      share ? kicked(pose, force * share * strength, (sides[i] ?? 0) * Math.abs(share)) : pose]))
    keys.push([duration, pose])
    return new track.constructor(track.name, keys.map(([time]) => time), keys.flatMap(([, value]) => value))
  }
  const tracks = stance.tracks.map(track => {
    const pose = Array.from(track.createInterpolant().evaluate(0))
    const [, bone, property] = track.name.match(/mixamorig(\w+)\.(\w+)$/) ?? []
    if (property === 'quaternion' && (kick[bone] || sway[bone])) return shaken(track, pose, (rest, share, aside) =>
      turned(rest, scaled(kick[bone], share).map((turn, axis) => turn + scaled(sway[bone], aside)[axis])))
    if (bone === 'Hips' && property === 'position') return shaken(track, pose, (rest, share) => moved(rest, share * hipsBack))
    return held(track, duration)
  })
  return new THREE.AnimationClip(name, duration, tracks)
}

/** The stance the burst `name` is made of. */
export const stanceOf = name => bursts[name].stance
