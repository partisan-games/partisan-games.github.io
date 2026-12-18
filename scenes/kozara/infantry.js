import { Box3, BufferGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix3, Matrix4, Quaternion, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import Animator from '/core3d/actor/Animator.js'
import { loadedModel } from '/core3d/assets/models.js'
import { coverSoldiers, modelsOf } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { meshModel as lowpolyGerman } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { dressedAs } from '/core3d/actor/looks/lookBook.js'
import { hits } from '/core/gameplay/durability.js'
import { riflemanSize as size, Target } from './targets.js'

/** The German rifleman of the ring, aiming his rifle. */
const soldier = coverSoldiers.german
/** The rifleman marching with the long column, the lowpoly one in feldgrau, as many hundreds are drawn (owner). */
export const marcher = dressedAs({ ...soldier, model: { ...soldier.model, file: lowpolyGerman.file } }, 'germanLowpoly',
  'feldgrau')
/** What a game awaits before it makes the infantry and the marchers. */
export const infantryModels = [...modelsOf(soldier), ...modelsOf(marcher)]

/**
 * The infantry closing the ring round Kozara, so the plain under the plane is full of troops (owner): `companies` of
 * `ranks` lines of `files` riflemen, `apart` metres from one another, facing the hills, each company a few hundred
 * metres to some two kilometres from the village they gather round. Their number and places are approximated.
 */
export const infantry = { companies: 14, ranks: 3, files: 10, apart: 5, near: 250, far: 2200 }

/**
 * Rifle fire from the infantry at the low plane: each fires every `interval` seconds while the plane is within `reach`
 * metres, hitting it by `chance` at point-blank, falling with the square of its share of the reach. Hundreds fire, so
 * each hits rarely, or the plane would fall in seconds; they fire only at a plane within `arc` to either side of where
 * they face, towards Kozara, as their figures aim (owner). The numbers are approximated.
 */
export const infantryFire = { reach: 500, interval: 3, chance: .004, damage: hits.rifle.damage, arc: Math.PI / 4 }

/**
 * The riflemen of `infantry` on `land` round `place`, the companies spread evenly round it, each line across its aim at
 * `toward`. Their places follow from their numbers alone, so the ring is the same every game.
 */
export function infantryAround(land, place, toward) {
  const at = land.place(place), to = land.place(toward)
  const yaw = Math.atan2(at.z - to.z, to.x - at.x)
  const across = { x: Math.sin(yaw), z: Math.cos(yaw) }, ahead = { x: Math.cos(yaw), z: -Math.sin(yaw) }
  const { companies, ranks, files, apart, near, far } = infantry
  return Array.from({ length: companies }, (_, company) => {
    // a golden-angle spiral, so the companies fill the circle without lining up
    const turn = company * 2.39996, reach = near + (far - near) * Math.sqrt((company + .5) / companies)
    const middle = { x: at.x + Math.cos(turn) * reach, z: at.z + Math.sin(turn) * reach }
    return Array.from({ length: ranks * files }, (_, i) => {
      const rank = Math.floor(i / files), file = i % files
      const side = (file - (files - 1) / 2) * apart + (rank % 2) * apart / 2, back = rank * apart
      const x = middle.x + across.x * side - ahead.x * back, z = middle.z + across.z * side - ahead.z * back
      return new Target({ kind: 'soldier', x, y: land.heightAt(x, z), z, yaw, size })
    })
  }).flat()
}

/** Keeps the figure's materials but draws each slot once, though the imported figure splits it into many runs. */
function batchLayout({ geometry, material }) {
  const layout = new BufferGeometry()
  const uv = geometry.getAttribute('uv')
  if (uv) layout.setAttribute('uv', uv)
  if (!Array.isArray(material)) return layout.setIndex(geometry.index)
  const { index } = geometry
  const indices = []
  material.forEach((_, slot) => {
    const start = indices.length
    for (const group of geometry.groups) {
      if (group.materialIndex !== slot) continue
      for (let i = group.start; i < group.start + group.count; i++) indices.push(index ? index.getX(i) : i)
    }
    if (indices.length > start) layout.addGroup(start, indices.length - start, slot)
  })
  return layout.setIndex(indices)
}

/** The `part` as it stands posed, its bones applied, in the figure's space. */
function posed(part) {
  const layout = batchLayout(part)
  const positions = part.geometry.getAttribute('position'), normals = part.geometry.getAttribute('normal')
  const vertices = new Float32Array(positions.count * 3), directions = new Float32Array(positions.count * 3)
  const point = new Vector3(), normal = new Vector3(), normalMatrix = new Matrix3().getNormalMatrix(part.matrixWorld)
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i)
    normal.fromBufferAttribute(normals, i)
    if (part.isSkinnedMesh) {
      normal.add(point)
      part.applyBoneTransform(i, point)
      part.applyBoneTransform(i, normal).sub(point)
    }
    point.applyMatrix4(part.matrixWorld)
    normal.applyNormalMatrix(normalMatrix).normalize()
    vertices.set([point.x, point.y, point.z], i * 3)
    directions.set([normal.x, normal.y, normal.z], i * 3)
  }
  return layout.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    .setAttribute('normal', new Float32BufferAttribute(directions, 3))
}

const up = new Vector3(0, 1, 0), along = new Vector3(), lying = new Quaternion(), standing = new Quaternion()
const matrix = new Matrix4(), where = new Vector3(), one = new Vector3(1, 1, 1)

/**
 * How the riflemen look: one `figure` of `coverSoldiers` in the first moment of his `clip`, aiming his rifle unless told
 * otherwise, posed once and drawn for all as one batch for each of its parts, as hundreds of animated figures would not
 * run; each stands where his body is, followed each frame if they are `moving`, and one killed lies on his back where he
 * fell.
 */
export default class InfantryView {
  constructor(soldiers, { figure: shown = soldier, clip = 'aim', moving = false } = {}) {
    Object.assign(this, { soldiers, moving })
    const source = loadedModel(shown.model)
    const figure = clone(source)
    shown.dress?.(figure)
    const anim = new Animator({ mesh: figure, animations: source.userData.animations,
      animDict: { [clip]: shown.model.animDict[clip] }, twoHandedWeapon: shown.weapon })
    anim.getAction(clip).play()
    // the pose first, then his hands on the rifle
    anim.update(0)
    figure.updateMatrixWorld(true)
    const parts = []
    figure.traverse(part => {
      if (part.isMesh && part.visible) parts.push(part)
    })
    const shapes = parts.map(posed)
    // his lowest point on the ground, as the lowpoly figure stands some way above his root
    const bounds = new Box3()
    for (const shape of shapes) {
      shape.computeBoundingBox()
      bounds.union(shape.boundingBox)
    }
    for (const shape of shapes) shape.translate(0, -bounds.min.y, 0)
    this.mesh = new Group()
    this.batches = parts.map((part, i) => {
      const batch = new InstancedMesh(shapes[i], part.material, soldiers.length)
      // the bounds are measured once, where the marchers started
      batch.frustumCulled = !moving
      this.mesh.add(batch)
      return batch
    })
    this.fallen = soldiers.map(() => false)
    soldiers.forEach((_, i) => this.place(i))
    for (const batch of this.batches) batch.computeBoundingSphere()
  }

  /** The `i`th soldier where he stands facing his aim, or lying on his back once killed. */
  place(i) {
    const { x, y, z, yaw } = this.soldiers[i]
    // the figure faces -z, a body +x at yaw 0
    standing.setFromAxisAngle(up, yaw - Math.PI / 2)
    if (this.fallen[i]) standing.multiply(lying.setFromAxisAngle(along.set(1, 0, 0), Math.PI / 2))
    matrix.compose(where.set(x, y + (this.fallen[i] ? .15 : 0), z), standing, one)
    for (const batch of this.batches) {
      batch.setMatrixAt(i, matrix)
      batch.instanceMatrix.needsUpdate = true
    }
  }

  /** Moves those that walk, if `moving`, and lays down the newly killed. */
  update() {
    this.soldiers.forEach((body, i) => {
      if (body.alive ? !this.moving : this.fallen[i]) return
      this.fallen[i] = !body.alive
      this.place(i)
    })
  }

  end() {
    for (const batch of this.batches) {
      batch.geometry.dispose()
      batch.dispose()
    }
  }
}
