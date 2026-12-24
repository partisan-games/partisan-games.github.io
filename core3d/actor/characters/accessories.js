import { isHandheld } from '/config.js'

/**
 * Accessories, the things a figure wears or carries over its clothes, as a pack, a cap, grenades on a belt or a
 * blanket roll (owner, 2026-12-03): each put on and taken off on its own, a game giving a figure those it has and the
 * catalogue any of them.
 */

/**
 * An accessory `id`, shown by its `name`, which needs its `models` loaded and is put on a figure's mesh by `put`, which
 * returns what it put on, one object or several; of the accessories of one `group`, as an army's markings, a figure
 * wears one at a time.
 */
export const accessory = (id, name, models, put, group) => ({ id, name, models, put, ...group && { group } })

const omitted = new WeakMap()
const gameDresses = new WeakSet()

/** Whether a game uses this accessory on the current device. */
export const accessoryInGame = item => !isHandheld || !item.omitOnHandheld

/** Applies the device's accessory budget while dressing a figure for gameplay. */
export function dressForGame(mesh, dress, ...args) {
  if (!dress) return
  if (!isHandheld || gameDresses.has(mesh)) return dress(mesh, ...args)
  gameDresses.add(mesh)
  try {
    return dress(mesh, ...args)
  } finally {
    gameDresses.delete(mesh)
  }
}

/** Dress a figure without constructing the listed accessories; nested calls and failures restore the previous choice. */
export function dressWithoutAccessories(mesh, ids, dress) {
  const previous = omitted.get(mesh)
  omitted.set(mesh, new Set([...(previous ?? []), ...ids]))
  try {
    return dress()
  } finally {
    if (previous) omitted.set(mesh, previous)
    else omitted.delete(mesh)
  }
}

/** `chosen`, whether each of `accessories` is worn by its id, with `id` put on and the others of its group taken off. */
export function choose(chosen, accessories, id) {
  const { group } = accessories.find(accessory => accessory.id === id)
  for (const other of accessories) if (group && other.group === group) chosen.set(other.id, false)
  return chosen.set(id, true)
}

/** `accessory` put on the figure `mesh`, its models loaded; what it put on, each marked as of it. */
export function wearAccessory(mesh, accessory) {
  if (omitted.get(mesh)?.has(accessory.id)) return []
  if (gameDresses.has(mesh) && !accessoryInGame(accessory)) return []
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

/**
 * The accessory `id` taken off the figure `mesh`, the geometry made for it alone, as a marking's, freed; a model it
 * shares with others stays.
 */
export function takeOffAccessory(mesh, id) {
  for (const object of wornAccessory(mesh, id)) {
    object.removeFromParent()
    if (object.userData.ownGeometry) object.geometry.dispose()
  }
}
