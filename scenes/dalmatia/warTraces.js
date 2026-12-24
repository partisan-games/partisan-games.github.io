import * as THREE from 'three'
import { seeded } from '/core/utils/random.js'
import { loadedModel } from '/core3d/assets/models.js'
import WarDebris, { TruckDebris, createScorch, scorchPicture, warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { model as gunModel } from '/core3d/actor/derived/Cannon.js'
import FieldGunDamage from '/core3d/actor/artillery/FieldGunDamage.js'
import { assets } from '/config.js'
import { roadAt } from './enemies.js'

/**
 * Where the fighting of the days before passed along the road, between the ambushes: at each place `at` metres from
 * the start, a burnt-out `wreck`, a lorry or a field gun, `aside` metres off the road's middle (+ on its right as it
 * runs), on a burnt patch where the shell struck, with barrels and ammunition boxes strewn round it.
 */
export const battlefields = [
  { at: 50, wreck: 'lorry', aside: 7 },
  { at: 390, wreck: 'gun', aside: -7 },
  { at: 670, wreck: 'lorry', aside: -8 },
  { at: 950, wreck: 'gun', aside: 7 },
  { at: 1210, wreck: 'lorry', aside: 8 },
  { at: 1480, wreck: 'gun', aside: -7 },
  { at: 1790, wreck: 'lorry', aside: -7 },
]

/**
 * Everything lies loose, for the car to hit and shove, each of its `mass` in kilograms: a lorry burnt to its frame, a
 * gun, a barrel, an ammunition box. `litter` pieces lie `spread` metres round each wreck, always clear of it, `scorch` metres across the
 * burnt patch on the first level ground from it toward the road; a place blocked by something kept clear moves `shift` metres along the road.
 */
const mass = { lorry: 1500, gun: 1000, barrel: 60, 'ammunition-box': 25 }
const litter = { count: 3, spread: [2.5, 5] }
const scorch = [4, 6]
const shift = 15

/** What to load; the game awaits requestModels(models) before it lays the traces. */
export const models = [warDebris.truck.model, gunModel, warDebris.barrel.model, warDebris['ammunition-box'].model]

/**
 * The war's traces along the road of `curve`, on the ground `groundAt` gives, loose on `physics`, each place clear of
 * the `clear` circles `[x, z, radius]`. Gives the burnt patches to show, the `taken` circles of the places, and the
 * `wrecks` to end with the game.
 */
export function layWarTraces({ curve, groundAt, physics, clear, random = seeded(1943) }) {
  const patches = [], taken = [], wrecks = []
  const scorchMap = new THREE.TextureLoader().load(assets.images + scorchPicture)
  const blocked = (x, z, apart) => clear.some(([cx, cz, r]) => Math.hypot(cx - x, cz - z) < r + apart)

  // a visual inside an unseen box of its size, the box's bottom on the highest ground under it; gives how far its
  // corners reach from its middle
  const loose = (visual, x, z, yaw, kilograms) => {
    const box = new THREE.Box3().setFromObject(visual)
    const size = box.getSize(new THREE.Vector3()), middle = box.getCenter(new THREE.Vector3())
    const body = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z))
    body.material.visible = false
    visual.position.sub(middle)
    body.add(visual)
    const reach = Math.hypot(size.x, size.z) / 2
    const ground = Math.max(...[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dz]) => groundAt(x + dx * reach, z + dz * reach)))
    body.position.set(x, ground + size.y / 2 + .05, z)
    body.rotation.y = yaw
    physics.add(body, kilograms)
    return reach
  }

  const flat = (x, z) => {
    const base = groundAt(x, z)
    return Math.abs(base - groundAt(x + 2, z)) < .1 && Math.abs(base - groundAt(x, z + 2)) < .1
  }

  for (const { at, wreck, aside } of battlefields) {
    let place
    for (let along = at; along < at + shift * 4; along += shift) {
      const { point, way } = roadAt(curve, along)
      const x = point.x - way.z * aside, z = point.z + way.x * aside
      if (!blocked(x, z, 5)) {
        place = { x, z, way, point }
        break
      }
    }
    if (!place) continue
    const { x, z, way, point } = place
    taken.push([x, z, litter.spread[1] + 2])

    const level = [1, .75, .5].map(share => ({ x: THREE.MathUtils.lerp(point.x, x, share),
      z: THREE.MathUtils.lerp(point.z, z, share) })).find(({ x, z }) => flat(x, z))
    if (level) {
      const patch = createScorch(THREE.MathUtils.lerp(...scorch, random()), scorchMap)
      patch.position.set(level.x, patch.position.y + groundAt(level.x, level.z), level.z)
      patch.rotation.z = random() * Math.PI * 2
      patches.push(patch)
    }

    // pushed off the road, at a slant to it
    const yaw = Math.atan2(way.x, way.z) + (random() - .5) * 1.2
    let reach
    if (wreck === 'lorry') {
      const lorry = new TruckDebris('truck')
      lorry.setState('wreck')
      wrecks.push(lorry)
      reach = loose(lorry.mesh, x, z, yaw, mass.lorry)
    } else {
      const mesh = loadedModel(gunModel).clone(true)
      const damage = new FieldGunDamage({ dead: true, health: { current: 0, maximum: 1 } }, mesh)
      damage.update(1)
      wrecks.push(damage)
      reach = loose(mesh, x, z, yaw + Math.PI / 2, mass.gun)
    }

    for (let i = 0; i < litter.count; i++) {
      const kind = i === 1 ? 'ammunition-box' : 'barrel'
      // never inside the wreck, out of which the ground's solver would push it down through the land
      const angle = random() * Math.PI * 2, away = Math.max(THREE.MathUtils.lerp(...litter.spread, random()), reach + 1)
      loose(new WarDebris(kind).mesh, x + Math.cos(angle) * away, z + Math.sin(angle) * away, random() * Math.PI * 2,
        mass[kind])
    }
  }
  return { patches, taken, wrecks }
}
