import * as THREE from 'three'

/**
 * The clips a figure holds still as another clip starts, which Mixamo has none of: a machine gunner crouched aiming,
 * as he fires crouched, without the shots (owner, 2026-12-02), and a rifleman so between his shots from a wagon
 * (owner), as its first frame is its aim before the first kick. Each names the clip it is made of.
 */
const stills = { 'Crouch Aim': 'Crouch Rapid Fire', 'Crouch Rifle Aim': 'Fire Rifle Crouch' }

/** Whether `name` is a clip held still. */
export const isStill = name => name in stills

/** The clip the still `name` is made of. */
export const sourceOfStill = name => stills[name]

/** `track` held for `duration` at its value at its start. */
export const held = (track, duration) => {
  const pose = Array.from(track.createInterpolant().evaluate(0))
  return new track.constructor(track.name, [0, duration], [...pose, ...pose])
}

/** The still `name`, `clip` held at its first frame. */
export const stillOf = (name, clip) => new THREE.AnimationClip(name, 1, clip.tracks.map(track => held(track, 1)))
