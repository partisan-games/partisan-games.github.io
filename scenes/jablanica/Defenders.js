import * as THREE from 'three'
import { Ammo, createRigidBody } from '/core3d/physics/index.js'
import CoverPlaces from '/core/gameplay/controllers/CoverPlaces.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { sideCap } from '/core3d/actor/derived/ww2/ItalianLowpoly.js'
import { italianWeapons } from '/core3d/actor/derived/ww2/italianLooks.js'
import { wearAccessory } from '/core3d/actor/characters/accessories.js'
import makeInfantryFighter from '/core3d/actor/characters/InfantryFighter.js'
import Gunner from './Gunner.js'
import { bankHeight } from './Canyon.js'
import { clearFortPath } from './fortPath.js'

const italianGuns = { 'kar98k': italianWeapons.rifle, 'mab-38': italianWeapons.mp40, 'breda-30': italianWeapons.mg }
/**
 * An Italian soldier on the shared low-poly body, in his side cap, of his `face` and his `weapon`, by their names
 * (owner, 2026-12-20).
 */
function italian(face, weapon) {
  const look = figureOf('italianLowpoly', 'grigioverde', { face })
  return { ...look, weapon: italianGuns[weapon], dress(mesh, textures) {
    look.dress(mesh, textures)
    wearAccessory(mesh, sideCap)
  } }
}
const infantry = [
  [-3.95, -2.45, italian('prvobitno', 'kar98k')], [-.9, -3.1, italian('mladji', 'kar98k')],
  [.65, -4.15, italian('uglasto', 'mab-38')], [2.5, -2, italian('usko', 'kar98k')],
  [4.15, -3.1, italian('starije', 'mab-38')], [2.6, -4.15, italian('mladji', 'kar98k')],
]
const gunners = [italian('uglasto', 'breda-30'), italian('starije', 'breda-30'), italian('prvobitno', 'breda-30'),
  italian('usko', 'breda-30')]
export const defenderModels = [...new Set([...infantry.map(([, , look]) => look), ...gunners]
  .flatMap(look => [...look.models, look.weapon.model]))]
const up = new THREE.Vector3(0, 1, 0)
const surrenderSpeed = 1.45
/** How likely a shell bursting near a defender brings him down; a third live through it, so the fight lasts longer (owner). */
const blastKill = 2 / 3
const prisonerStep = new THREE.Vector3()

// Boxes follow the firing pose. Ammo tests them as one body instead of one broad-phase entry per limb.
function hitBody(physics, origin, segments) {
  const { own } = physics
  const compound = own(new Ammo.btCompoundShape())
  for (const [a, b, width, depth] of segments) {
    const axis = b.clone().sub(a)
    const center = a.clone().lerp(b, .5).sub(origin)
    const half = new Ammo.btVector3(width / 2, axis.length() / 2, depth / 2)
    const box = own(new Ammo.btBoxShape(half))
    const rotation = new THREE.Quaternion().setFromUnitVectors(up, axis.normalize())
    const q = new Ammo.btQuaternion(rotation.x, rotation.y, rotation.z, rotation.w)
    const p = new Ammo.btVector3(center.x, center.y, center.z)
    const transform = new Ammo.btTransform()
    transform.setIdentity()
    transform.setRotation(q)
    transform.setOrigin(p)
    compound.addChildShape(transform, box)
    for (const temporary of [transform, p, q, half]) Ammo.destroy(temporary)
  }
  const collider = new THREE.Object3D()
  collider.position.copy(origin)
  collider.userData.body = createRigidBody({ mesh: collider, shape: compound, own, mass: 0 })
  physics.add(collider, 0)
  return collider
}

/** Defenders hold the fort and move up to vacant slits with their shell colliders. */
export default class Defenders {
  constructor(scene, physics, slits, front, stones) {
    this.physics = physics
    this.contacts = new Map()
    this.members = []
    this.posts = []
    this.positions = new CoverPlaces()
    this.slits = slits
    this.stones = stones
    this.nextRelief = 0
    this.nativePosition = physics.own(new Ammo.btVector3())
    const target = [{ position: new THREE.Vector3() }]
    const add = (position, look, slit) => {
      const fighter = makeInfantryFighter(look, target)
      scene.add(fighter.mesh)
      fighter.place(position, bankHeight)
      const { muzzle } = fighter.gun
      if (slit) {
        const offset = slit.position.clone().sub(muzzle.getWorldPosition(new THREE.Vector3()))
        fighter.mesh.position.add(offset)
      }
      fighter.measureLimbs()
      const member = { fighter, gunner: new Gunner(), position: muzzle.getWorldPosition(new THREE.Vector3()),
        slit, rounds: look.weapon.rounds }
      this.members.push(member)
      this.posts.push(member)
      if (slit) this.positions.claim(slit, member)
      const segments = fighter.limbs.map(({ line, width, depth }) => [line.start.clone(), line.end.clone(), width, depth])
      segments.push([fighter.gun.grip.rifle.getWorldPosition(new THREE.Vector3()), member.position, .09, .09])
      member.collider = hitBody(physics, segments[0][0], segments)
      this.contacts.set(Ammo.getPointer(member.collider.userData.body), member)
    }
    slits.forEach((slit, index) => add(slit.position.clone(), gunners[index % gunners.length], slit))
    for (const [x, dz, look] of infantry) {
      const z = front + dz
      add(new THREE.Vector3(x, bankHeight(x, z), z), look)
    }
  }

  get living() {
    return this.posts.length
  }

  get prisonersReady() {
    return this.surrendering && this.posts.every(member => !member.route.length)
  }

  hit(id) {
    const member = this.contacts.get(id)
    if (member) this.kill(member)
  }

  blast(point, radius, walls) {
    for (const member of this.members)
      if (member.fighter.alive && member.fighter.reachedBy(point, radius, walls) && Math.random() < blastKill) this.kill(member)
  }

  kill(member) {
    member.fighter.fall()
    this.positions.release(member.slit ?? member.destination, member)
    this.contacts.delete(Ammo.getPointer(member.collider.userData.body))
    this.physics.remove(member.collider)
    this.posts.splice(this.posts.indexOf(member), 1)
  }

  surrender(front) {
    if (this.surrendering) return
    this.surrendering = true
    const survivors = this.posts.filter(member => member.fighter.alive)
    survivors.forEach((member, index) => {
      this.contacts.delete(Ammo.getPointer(member.collider.userData.body))
      this.physics.remove(member.collider)
      this.positions.release(member.slit ?? member.destination, member)
      member.destination = null
      member.fighter.surrender()
      member.surrenderDelay = index * .3
      const from = member.fighter.mesh.position
      const side = from.x < -2.4 ? -1 : 1
      const flank = side * 6.2
      member.groundOffset = from.y - bankHeight(from.x, from.z)
      const place = (x, z) => new THREE.Vector3(x, bankHeight(x, z) + member.groundOffset, z)
      member.route = [
        place(flank, front - 5.7),
        place(flank, front + 2.4),
        place((index - (survivors.length - 1) / 2) * .8, front + 4.2),
      ]
    })
  }

  advancePrisoner(member, dt) {
    if (member.surrenderDelay > 0) {
      member.surrenderDelay -= dt
      member.fighter.updateSurrender(dt, false)
      return
    }
    const destination = member.route[0]
    if (!destination) return member.fighter.updateSurrender(dt, false)
    const step = prisonerStep.subVectors(destination, member.fighter.mesh.position)
    const distance = step.length()
    step.clampLength(0, surrenderSpeed * dt)
    member.fighter.move(step, { facing: true })
    member.position.add(step)
    if (distance <= surrenderSpeed * dt) member.route.shift()
    member.fighter.updateSurrender(dt, true)
  }

  assignRelief() {
    for (const slit of this.slits) {
      if (!this.positions.free(slit)) continue
      const reserves = this.posts.filter(member => !member.slit && !member.destination)
      reserves.sort((a, b) => a.position.distanceToSquared(slit.position) - b.position.distanceToSquared(slit.position))
      for (const reserve of reserves) {
        const head = reserve.collider.position
        const arrival = slit.position.clone().sub(reserve.position).add(head)
        if (!clearFortPath(head, arrival, this.stones, .14) || !this.positions.claim(slit, reserve)) continue
        reserve.destination = slit
        break
      }
    }
  }

  advance(member, dt) {
    const slit = member.destination
    const step = slit.position.clone().sub(member.position)
    const distance = step.length()
    step.clampLength(0, 1.15 * dt)
    const { collider } = member
    const next = collider.position.clone().add(step)
    if (!clearFortPath(collider.position, next, this.stones, .14)) {
      this.positions.release(slit, member)
      member.destination = null
      return
    }
    member.fighter.move(step)
    member.position.add(step)
    collider.position.copy(next)
    const { body } = collider.userData
    const transform = body.getWorldTransform()
    this.nativePosition.setValue(next.x, next.y, next.z)
    transform.setOrigin(this.nativePosition)
    body.setWorldTransform(transform)
    body.getMotionState().setWorldTransform(transform)
    this.physics.physicsWorld.updateSingleAabb(body)
    if (distance <= 1.15 * dt) {
      member.slit = slit
      member.destination = null
      member.gunner.wait = .8
    }
  }

  update(dt) {
    if (this.surrendering) {
      for (const member of this.posts) this.advancePrisoner(member, dt)
      return
    }
    this.nextRelief -= dt
    if (this.nextRelief <= 0) {
      this.assignRelief()
      this.nextRelief = 1
    }
    for (const member of this.posts)
      if (member.destination) this.advance(member, dt)
    for (const { fighter } of this.members)
      if (!fighter.alive) fighter.update(dt)
  }
}
