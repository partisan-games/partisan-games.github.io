/**
 * Accessories, the things a figure wears or carries over its clothes, as a pack, a cap, grenades on a belt or a
 * blanket roll (owner, 2026-12-03): each put on and taken off on its own, a game giving a figure those it has and the
 * catalogue any of them.
 */

/**
 * An accessory `id`, shown by its `name`, which needs its `models` loaded and is put on a figure's mesh by `put`, which
 * returns what it put on, one object or several.
 */
export const accessory = (id, name, models, put) => ({ id, name, models, put })

/** `accessory` put on the figure `mesh`, its models loaded; what it put on, each marked as of it. */
export function wearAccessory(mesh, accessory) {
  const worn = [accessory.put(mesh)].flat()
  for (const object of worn) object.userData.accessory = accessory.id
  return worn
}

/** What of the accessory `id` the figure `mesh` wears. */
export function wornAccessory(mesh, id) {
  const worn = []
  mesh.traverse(object => {
    if (object.userData.accessory === id) worn.push(object)
  })
  return worn
}

/** The accessory `id` taken off the figure `mesh`. */
export function takeOffAccessory(mesh, id) {
  for (const object of wornAccessory(mesh, id)) object.removeFromParent()
}
