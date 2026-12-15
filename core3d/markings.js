import { BufferGeometry, Euler, Float32BufferAttribute, Matrix4, Mesh, MeshStandardMaterial, SRGBColorSpace,
  NearestFilter, Raycaster, TextureLoader, Vector3 } from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { assets } from '/config.js'
import places from '/data/markings.json' with { type: 'json' }

/**
 * The markings a model wears as add-ons, apart from its pictures (AR-48): per model file and army, each a picture of
 * assets/images/markings at `at` in the space of the model as its file holds it, facing out along `normal`, its top
 * along `up` (to the nose on a wing, up elsewhere), `width` by `height` big, read from outside. It is laid onto the part
 * under it, as its child, so a marking on a turret turns with it, and cast straight along its normal, so it stretches
 * where the part curves away: it goes where the part is flat. A model wears its first army's when it is loaded.
 * `acrossMaterials` projects one marking across the sibling material meshes of the same rigid body.
 */

// the name the catalogue's bare look hides markings by
const NAME = 'Markings'
/** Whether `object` is a marking laid by layMarkings. */
export const isMarking = object => object.name === NAME

// one material a marking, shared by every model that wears it, as a model's own are
const materials = new Map()

function materialOf(mark) {
  if (!materials.has(mark)) {
    const map = new TextureLoader().load(`${assets.images}markings/${mark}.webp`)
    map.colorSpace = SRGBColorSpace
    map.magFilter = map.minFilter = NearestFilter
    materials.set(mark, new MeshStandardMaterial({ name: NAME, map, alphaTest: .5, roughness: .9, polygonOffset: true,
      polygonOffsetFactor: -4 }))
  }
  return materials.get(mark)
}

/** The triangles of `geometry` that face along `normal`, so a marking on a wing stays off its underside. */
function facing(geometry, normal) {
  const { position } = geometry.attributes
  const { index } = geometry
  const count = index ? index.count : position.count
  const corner = i => new Vector3().fromBufferAttribute(position, index ? index.getX(i) : i)
  const kept = []
  for (let i = 0; i < count; i += 3) {
    const [a, b, c] = [corner(i), corner(i + 1), corner(i + 2)]
    const face = new Vector3().subVectors(c, b).cross(new Vector3().subVectors(a, b)).normalize()
    if (face.dot(normal) > .2) kept.push(...a.toArray(), ...b.toArray(), ...c.toArray())
  }
  const out = new BufferGeometry()
  out.setAttribute('position', new Float32BufferAttribute(kept, 3))
  out.computeVertexNormals()
  return out
}

/** A marking's mesh, in the space of `part`, by its place there. */
function laid(part, { at, normal, up, width, height, acrossMaterials }, material) {
  const z = normal.clone().normalize()
  const y = up.clone().projectOnPlane(z).normalize()
  const x = new Vector3().crossVectors(y, z)
  const orientation = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  let surface
  if (acrossMaterials) {
    // glTF represents one body with several materials as sibling meshes. A decal
    // crossing that material boundary must project onto the whole rigid body.
    const positions = []
    const toPart = part.matrixWorld.clone().invert()
    for (const sibling of part.parent.children) {
      if (!sibling.isMesh || sibling.isSkinnedMesh || isMarking(sibling)) continue
      const transformed = sibling.geometry.clone().applyMatrix4(toPart.clone().multiply(sibling.matrixWorld))
      const faces = facing(transformed, z)
      positions.push(...faces.attributes.position.array)
      faces.dispose()
      transformed.dispose()
    }
    surface = new BufferGeometry()
    surface.setAttribute('position', new Float32BufferAttribute(positions, 3))
  } else surface = facing(part.geometry, z)
  const geometry = new DecalGeometry(new Mesh(surface), at, orientation,
    new Vector3(width, height, Math.max(width, height) / 2))
  surface.dispose()
  const mesh = new Mesh(geometry, material)
  mesh.name = NAME
  // made for it alone, so freed when it is taken off; its material is shared
  mesh.userData.ownGeometry = true
  return mesh
}

const ray = new Raycaster()

/** The part of `root` under the place `place` of its space, and the place in that part's space; none over a gap. */
function onPart(root, { at, normal, up, width, height, acrossMaterials }) {
  const reach = Math.max(width, height)
  const out = new Vector3(...normal).normalize()
  ray.set(root.localToWorld(new Vector3(...at).addScaledVector(out, reach)), out.clone().transformDirection(root.matrixWorld).negate())
  ray.far = 2 * reach * root.matrixWorld.getMaxScaleOnAxis()
  const hit = ray.intersectObject(root, true).find(({ object }) => object.isMesh && !object.isSkinnedMesh && !isMarking(object))
  if (!hit) return undefined
  const part = hit.object
  const toPart = part.matrixWorld.clone().invert().multiply(root.matrixWorld)
  const scale = toPart.getMaxScaleOnAxis()
  return { part, at: new Vector3(...at).applyMatrix4(toPart), normal: out.transformDirection(toPart),
    up: new Vector3(...up).transformDirection(toPart), width: width * scale, height: height * scale, acrossMaterials }
}

/** The armies whose markings the model `file` (as config.assets.models names it) can wear. */
export const armiesOf = file => Object.keys(places[file] ?? {})

/** The model in `mesh` whose space the places are in: the one loadModel marked, or `mesh` itself. */
function rootOf(mesh) {
  let root = mesh
  mesh.traverse(object => {
    if (object.userData.markingsRoot && root === mesh) root = object
  })
  return root
}

/** The markings of `army` laid on the parts of `mesh`, a model of `file`, each marked as of that army: the meshes laid. */
export function layMarkings(mesh, file, army) {
  const root = rootOf(mesh)
  root.updateWorldMatrix(true, true)
  return (places[file]?.[army] ?? []).map(place => [place, onPart(root, place)]).filter(([, on]) => on).map(([place, on]) => {
    const marking = laid(on.part, on, materialOf(place.mark))
    marking.userData.accessory = army
    on.part.add(marking)
    return marking
  })
}

/** The markings `mesh` wears taken off, those of `army` laid instead. */
export function wearMarkings(mesh, file, army) {
  const worn = []
  mesh.traverse(object => isMarking(object) && worn.push(object))
  for (const marking of worn) {
    marking.removeFromParent()
    marking.geometry.dispose()
  }
  return layMarkings(mesh, file, army)
}

/** A model just loaded from `file`, its space kept as the places', wearing the markings of its own army, the first. */
export function wearOwnMarkings(model, file) {
  model.userData.markingsRoot = true
  const [own] = armiesOf(file)
  if (own) layMarkings(model, file, own)
}
