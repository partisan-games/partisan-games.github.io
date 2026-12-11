import { BufferGeometry, Euler, Float32BufferAttribute, Matrix4, Mesh, MeshStandardMaterial, SRGBColorSpace,
  NearestFilter, TextureLoader, Vector3 } from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { assets } from '/config.js'
import places from '/data/markings.json' with { type: 'json' }

/**
 * The markings a model wears as add-ons, apart from its pictures (AR-48): per model file and look, each a picture of
 * assets/images/markings laid onto a part, the mesh with that material, `at` its spot in the part's own space, facing out
 * along `normal`, its top along `up` (to the nose on a wing, up elsewhere), `width` by `height` big, read from outside.
 * It is cast straight along its normal, so it stretches where the part curves away: it goes where the part is flat.
 */

// the name the catalogue's bare look hides markings by
const NAME = 'Markings'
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

/** A marking's mesh, in its part's own space. */
function laid(part, { at, normal, up, width, height }, material) {
  const z = new Vector3(...normal).normalize()
  const y = new Vector3(...up).projectOnPlane(z).normalize()
  const x = new Vector3().crossVectors(y, z)
  const orientation = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z))
  const surface = facing(part.geometry, z)
  const geometry = new DecalGeometry(new Mesh(surface), new Vector3(...at), orientation,
    new Vector3(width, height, Math.max(width, height) / 2))
  surface.dispose()
  const mesh = new Mesh(geometry, material)
  mesh.name = NAME
  return mesh
}

/** Whether `object` is a marking laid by layMarkings. */
export const isMarking = object => object.name === NAME

/** The armies whose markings the model `file` (as config.assets.models names it) can wear. */
export const armiesOf = file => Object.keys(places[file] ?? {})

/** The markings of `army` laid on the parts of `mesh`, a model of `file`: the meshes laid, each a child of its part. */
export function layMarkings(mesh, file, army) {
  const parts = new Map()
  // the first mesh of a material: a propeller cut from the airframe keeps the airframe's material
  mesh.traverse(part => part.isMesh && part.name !== NAME && !parts.has(part.material.name) && parts.set(part.material.name, part))
  return (places[file]?.[army] ?? []).filter(place => parts.has(place.part)).map(place => {
    const part = parts.get(place.part)
    const marking = laid(part, place, materialOf(place.mark))
    part.add(marking)
    return marking
  })
}
