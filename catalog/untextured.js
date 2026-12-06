/**
 * The pictures of the materials under `root` taken off, so that the model is seen bare, in its materials' colours; each
 * taken is kept in `taken`, by its material, to be put back. Called each frame, it also bares a picture a dress puts on
 * after the model is made.
 */
export function takeMaps(root, taken) {
  root.traverse(({ material }) => {
    for (const slot of [material ?? []].flat()) {
      if (!slot.map) continue
      taken.set(slot, slot.map)
      slot.map = null
      slot.needsUpdate = true
    }
  })
}

/** The pictures `taken` off put back on their materials, unless another was put on since. */
export function giveMaps(taken) {
  for (const [slot, map] of taken) {
    if (slot.map) continue
    slot.map = map
    slot.needsUpdate = true
  }
  taken.clear()
}
