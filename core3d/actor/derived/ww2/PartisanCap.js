import { Box3, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Matrix4, Mesh, Quaternion, Raycaster, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { partisanModel } from './Partisan.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import dressSutjeska, { drawPartisanCapStar, partisanOutfits } from './sutjeskaLook.js'
import { boneFrame, bonePoints, wear } from './wornGear.js'

// the cap is the part of the uniform's material above his brow, in the model's own units
const capMaterial = '_1___Default'
const brow = 2.355
const head = 'mixamorigHead'

export const models = [partisanModel]

/**
 * The caps of their own some wear, each its own picture of the cap over its points, in pixel art or not, under the
 * common red star: Pop Vlado's with his cross above it, Peko's in his cloth with the star alone (owner), and the same in pixel art.
 */
export const personalCaps = {
  'pop-vlado': { name: 'Pop Vlado', picture: 'winston/pop-vlado-cap-art.webp', pixelArt: true },
  peko: { name: 'Peko', picture: 'peko-dapcevic/cap-art.webp' },
  'peko-pixel-art': { name: 'Peko · Pixel art', picture: 'peko-dapcevic/pixel-art/cap-art.webp', pixelArt: true },
}

/** Every look of the partisan cap, by its id and name: Koča's two and the personal ones; the one list to choose from. */
export const capLooks = [{ id: 'osnovna', name: 'Osnovna' }, { id: 'sutjeska', name: 'Sutjeska' },
  ...Object.entries(personalCaps).map(([id, { name }]) => ({ id, name }))]

/** The triangles of `geometry`'s group drawn with `material` whose corners are all above the brow, as a geometry. */
function capOf(geometry, materials) {
  const { index, groups } = geometry
  const names = ['position', 'normal', 'uv', 'color'].filter(name => geometry.getAttribute(name))
  const values = Object.fromEntries(names.map(name => [name, []]))
  const position = geometry.getAttribute('position')
  for (const { start, count, materialIndex } of groups) {
    if (materials[materialIndex].name !== capMaterial) continue
    for (let i = start; i < start + count; i += 3) {
      const corners = [i, i + 1, i + 2].map(n => index ? index.getX(n) : n)
      if (corners.some(corner => position.getY(corner) <= brow)) continue
      for (const name of names) {
        const attribute = geometry.getAttribute(name)
        for (const corner of corners)
          for (let k = 0; k < attribute.itemSize; k++) values[name].push(attribute.array[corner * attribute.itemSize + k])
      }
    }
  }
  const cap = new BufferGeometry()
  for (const name of names) cap.setAttribute(name, new Float32BufferAttribute(values[name], geometry.getAttribute(name).itemSize))
  return cap
}

/** The middle of the top of the head of upright `points`, its size, and how round it is across and deep. */
function measure(points) {
  const box = new Box3().setFromPoints(points)
  const size = box.getSize(new Vector3())
  return { top: new Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2), size,
    girth: size.x + size.z }
}

/**
 * The cap of Koča's figure, as at Sutjeska or in his wool uniform (`osnovna`), or with a personal texture of `personalCaps`;
 * its source figure and skinned mesh, and its cap still in his own points.
 */
function partisanCap(look) {
  const figure = loadedModel(partisanModel).clone(true)
  // his wool uniform is put on him as modelled, not on him as at Sutjeska, whose shading darkens his cap, as the
  // catalogue's looks of him do
  const personal = personalCaps[look]
  if (look === 'osnovna' || personal && !personal.pixelArt) {
    dressFighter(figure, personal ? { [capMaterial]: personal.picture } : partisanOutfits.wool)
    drawPartisanCapStar(figure)
  } else dressSutjeska(figure)
  const skin = figure.getObjectByProperty('isSkinnedMesh', true)
  // the figure's own copy of the cloth, drawn inside too, as the cap is a shell with nothing under it
  const material = skin.material.find(({ name }) => name === capMaterial)
  material.side = DoubleSide
  // the star is drawn where the cap's own points are, so the cap keeps them and is only moved as a whole
  const cap = new Mesh(capOf(skin.geometry, skin.material), material)
  if (personal?.pixelArt) {
    pixelDress({ [capMaterial]: personal.picture })(cap)
    cap.material.color.setHex(0xffffff)
    drawPartisanCapStar(cap)
  }
  cap.geometry.computeBoundingBox()
  cap.castShadow = true
  return { figure, skin, cap }
}

/** The name of the cap a figure wears, by which the catalogue finds it. */
export const wornCapName = 'Partizanska kapa na glavi'

/**
 * Koča's partisan cap, in his `look`, `osnovna` or `sutjeska`, put on the head of the Mixamo figure `mesh`, moved by its head bone: as much
 * bigger as her head is round, by `fit`, `wide` more across round her hair and `long` from brow to nape; its rim
 * `sink` of her head down from its top, as his head under the cap is not modelled; and `back` of her head towards the
 * nape, not over the brow; then moved by `shift`, as `tuneWornCap` moves it, as the owner set it in the catalogue;
 * and the hair that would come out through it tucked under it, on every figure (owner).
 */
export function wearPartisanCap(mesh, seat = {}) {
  const { look = 'sutjeska', fit = .95, wide = 1.15, long = 1, sink = .3, back = .05 } = seat
  const { figure, skin: his, cap } = partisanCap(look)
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  figure.updateMatrixWorld(true)
  mesh.updateMatrixWorld(true)
  // his figure stands upright, his face where his star is, +Z of his points; her head is measured as her head bone
  // holds it, up and face its own +Y and +Z, so that the cap sits the same in whatever pose she is dressed
  const bone = skin.skeleton.bones.find(({ name }) => name === head)
  const frame = boneFrame(bone)
  const toFrame = frame.clone().invert()
  const theirs = measure(bonePoints(his, head, { without: capMaterial })),
    ours = measure(bonePoints(skin, head, { posed: true }).map(point => point.applyMatrix4(toFrame)))
  const scale = ours.girth / theirs.girth * fit
  const rim = new Box3().setFromBufferAttribute(cap.geometry.getAttribute('position')).applyMatrix4(his.matrixWorld).min.y
  const hisFace = new Vector3(0, 0, 1).transformDirection(his.matrixWorld).setY(0).normalize()
  const turn = new Quaternion().setFromUnitVectors(hisFace, new Vector3(0, 0, 1))
  const onHer = frame.multiply(new Matrix4().makeTranslation(ours.top.x, ours.top.y - sink * ours.size.y,
    ours.top.z - back * ours.size.z))
    // `wide` across her face, `long` from brow to nape
    .multiply(new Matrix4().makeScale(scale * wide, scale, scale * long))
    .multiply(new Matrix4().makeRotationFromQuaternion(turn))
    .multiply(new Matrix4().makeTranslation(-theirs.top.x, -rim, -theirs.top.z)).multiply(his.matrixWorld)
  wear(skin, head, cap, onHer)
  cap.name = wornCapName
  cap.updateMatrix()
  const center = cap.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(cap.matrix)
  cap.userData.worn = { mesh, seat, position: cap.position.clone(), quaternion: cap.quaternion.clone(),
    scale: cap.scale.clone(), center }
  shiftCap(cap, seat.shift)
  return cap
}

/**
 * Sets the worn `cap` `size` times as big as fitted and tilted its front up by `tilt` radians, both about its middle,
 * and `up`, `forward` and to her left (`aside`) of where it was fitted by so many metres, tucking then the hair of
 * each of the figure's skins that comes out through it.
 */
function shiftCap(cap, { size = 1, up = 0, forward = 0, aside = 0, tilt = 0 } = {}) {
  const { position, quaternion, scale, center, mesh } = cap.userData.worn
  const metre = 1 / cap.parent.getWorldScale(new Vector3()).x
  // about her head's +X, which turns her face's +Z down: so the other way
  const turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -tilt)
  cap.position.copy(position).sub(center).multiplyScalar(size).applyQuaternion(turn).add(center)
    .add(new Vector3(aside, up, forward).multiplyScalar(metre))
  cap.quaternion.copy(quaternion).premultiply(turn)
  cap.scale.copy(scale).multiplyScalar(size)
  if (cap.userData.worn.seat.tuck !== false)
    for (const skin of mesh.getObjectsByProperty('isSkinnedMesh', true)) tuckUnderCap(skin, cap)
}

/** The points of the open edge of the shell `geometry`, its rim: those of the edges that only one triangle has. */
function rimOf(geometry) {
  const position = geometry.getAttribute('position')
  const key = i => [0, 1, 2].map(axis => Math.round(position.getComponent(i, axis) * 1e5)).join()
  const corners = i => geometry.index ? geometry.index.getX(i) : i
  const edges = new Map()
  for (let i = 0; i < (geometry.index ?? position).count; i += 3)
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const ends = [corners(i + a), corners(i + b)]
      const id = ends.map(key).sort().join('|')
      edges.set(id, edges.has(id) ? null : ends)
    }
  return [...edges.values()].filter(Boolean).flat()
}

/**
 * Tucks under `cap` the points of `skin` that come out through it, hair that would show through it (owner, 2026-12-02):
 * each beyond its cloth, or within `inset` metres before it, seen from the middle of her head at its rim, is drawn that
 * far before the cloth instead, where her bones hold it now; those within `round` of its rim and within `clear` above it
 * stay, so that no gap opens under it. Each time from the whole of her, so that a cap moved tucks what comes through it then.
 */
function tuckUnderCap(skin, cap, { inset = .004, clear = .003, round = .03 } = {}) {
  if (!skin.userData.whole) {
    // her own copy, as copies of a figure share their geometry
    skin.geometry = skin.geometry.clone()
    skin.userData.whole = skin.geometry.getAttribute('position').array.slice()
  }
  const { geometry, skeleton } = skin
  const { position, skinIndex, skinWeight } = geometry.attributes
  position.array.set(skin.userData.whole)
  skin.updateMatrixWorld(true)
  cap.updateMatrixWorld(true)
  const frame = boneFrame(cap.parent), toFrame = frame.clone().invert()
  const toHead = new Matrix4().multiplyMatrices(toFrame, cap.matrixWorld)
  const cloth = cap.geometry.getAttribute('position')
  const clothInHead = Array.from({ length: cloth.count }, (_, i) => new Vector3().fromBufferAttribute(cloth, i).applyMatrix4(toHead))
  const outline = new Box3().setFromPoints(clothInHead)
  // how low its rim comes within `round` of a point; a point far from the rim, as under its crown, has none to keep it
  // the open edges of its lower half, as an open seam of its crown is none of its rim
  const rim = (cap.geometry.userData.rim ??= rimOf(cap.geometry)).map(i => clothInHead[i])
    .filter(({ y }) => y < (outline.min.y + outline.max.y) / 2)
  const rimAt = ({ x, z }) => rim.reduce((low, each) =>
    Math.hypot(each.x - x, each.z - z) < round ? Math.min(low, each.y) : low, Infinity)
  const middle = outline.getCenter(new Vector3()).setY(outline.min.y).applyMatrix4(frame)
  const near = new Box3().setFromObject(cap)
  const ray = new Raycaster(), point = new Vector3(), way = new Vector3(), inHead = new Vector3()
  // the matrix that carries point `i` from where it is modelled to where her bones hold it
  const posing = i => {
    const sum = new Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)
    for (let k = 0; k < 4; k++) {
      const weight = skinWeight.getComponent(i, k), bone = skinIndex.getComponent(i, k)
      if (!weight) continue
      const each = new Matrix4().multiplyMatrices(skeleton.bones[bone].matrixWorld, skeleton.boneInverses[bone])
      for (let n = 0; n < 16; n++) sum.elements[n] += weight * each.elements[n]
    }
    return new Matrix4().multiplyMatrices(skin.matrixWorld, skin.bindMatrixInverse).multiply(sum).multiply(skin.bindMatrix)
  }
  for (let i = 0; i < position.count; i++) {
    skin.applyBoneTransform(i, point.fromBufferAttribute(position, i)).applyMatrix4(skin.matrixWorld)
    if (!near.containsPoint(point)) continue
    inHead.copy(point).applyMatrix4(toFrame)
    const rimThere = rimAt(inHead)
    if (rimThere < Infinity && inHead.y < rimThere + clear) continue
    const distance = way.subVectors(point, middle).length()
    ray.set(middle, way.normalize())
    ray.far = distance + inset
    const [hit] = ray.intersectObject(cap, false)
    if (!hit) continue
    const tucked = middle.clone().addScaledVector(way, Math.max(0, hit.distance - inset))
    position.setXYZ(i, ...tucked.applyMatrix4(posing(i).invert()).toArray())
  }
  position.needsUpdate = true
}

/**
 * The cap `cap` that a figure wears, in `look` instead, as the catalogue tries it (owner, 2026-12-02): `size` times as
 * big and tilted its front up by `tilt` radians, both about its middle, and moved `up`, `forward` and to her left
 * (`aside`) by so many metres, from where her seat's `shift` puts it; returns the cap worn.
 */
export function tuneWornCap(cap, { look, size = 1, up = 0, forward = 0, aside = 0, tilt = 0 }) {
  let worn = cap
  if (look && look !== (cap.userData.worn.seat.look ?? 'sutjeska')) {
    const { mesh, seat } = cap.userData.worn
    cap.removeFromParent()
    worn = wearPartisanCap(mesh, { ...seat, look })
    worn.userData.accessory = cap.userData.accessory
  }
  const { size: fitted = 1, up: raised = 0, forward: ahead = 0, aside: beside = 0, tilt: tilted = 0 } =
    worn.userData.worn.seat.shift ?? {}
  shiftCap(worn, { size: fitted * size, up: raised + up, forward: ahead + forward, aside: beside + aside,
    tilt: tilted + tilt })
  return worn
}

/**
 * The partisan cap on its own in `look`: `osnovna`, `sutjeska`, or one of `personalCaps`.
 */
export default class PartisanCap {
  constructor(look = 'osnovna') {
    const { figure, skin, cap } = partisanCap(look)
    // as big as on him, turned with its star towards the catalogue's camera, set down on the ground
    figure.updateMatrixWorld(true)
    cap.scale.setFromMatrixScale(skin.matrixWorld)
    cap.rotation.y = Math.PI / 2
    this.mesh = new Group().add(cap)
    this.mesh.name = 'Partizanska kapa'
    this.mesh.position.y = -new Box3().setFromObject(cap).min.y
  }
}
