import * as THREE from 'three'

/** `clip` with only the tracks of bones `figure` has, so a clip made for one rig plays on a figure missing some. */
export function clipFor(figure, clip) {
  const tracks = clip.tracks.filter(track => figure.getObjectByName(track.name.split('.')[0]))
  return new THREE.AnimationClip(clip.name, clip.duration, tracks)
}

/** Plays `clip` once on `mixer`, holding its last pose, as a fall does; gives the action. */
export function playOnce(mixer, clip) {
  const action = mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  return action
}

/** Lays a fallen `figure` inside `mesh` on the ground at height `ground`, measured by its lowest point in its pose now. */
export function restOnGround(mesh, figure, ground = 0) {
  mesh.updateMatrixWorld(true)
  figure.traverse(part => part.skeleton?.update())
  mesh.position.y += ground - new THREE.Box3().setFromObject(figure, true).min.y
}
