/**
 * Draw fewer primitives of a GLB without changing how it looks: the opaque primitives of one mesh whose materials are
 * single flat colours (no picture) that differ only in that colour become one primitive. It gets one white material,
 * and each vertex carries its old colour as `COLOR_0` (the material colour times the baked occlusion the vertex
 * already had), which three.js multiplies back. Pictures, glass and other alpha, emission, metalness, roughness and
 * double-sidedness keep primitives apart; a material named by `--named` (a regular expression, for code that finds it by
 * name) is only merged with primitives of the very same material, and keeps its name and colour.
 *
 * By default nothing leaves its node. `--static` also merges the single-mesh leaf nodes that have no extras, do not
 * match `--keep` and share a parent: their transforms are baked into the vertices and one node, `Merged`, takes their
 * place. Nodes moved by code (control surfaces, propellers, bombs) and any named in `--keep` stay as they are.
 *
 * node scripts/glb-merge-flat-materials.mjs [--static] [--named regex] [--keep regex] model.glb...   (rewrites in place,
 * uncompressed: run `node scripts/glb-draco.mjs` after it)
 */
import { writeFile } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import parts from '../data/modelParts.json' with { type: 'json' }

// the parts the game finds by name (data/modelParts.json), and propellers
const standard = [parts.turret, parts.gun, parts.muzzle, parts.elevator, parts.rudder, parts.pilot, parts.propellerPrefix, ...parts.tracks, ...parts.ailerons,
  parts.wheelPrefix, parts.steerPrefix, parts.rodPrefix, parts.gearPrefix, parts.bombPrefix]
const moved = new RegExp(`^(Propeller|Wheel|${standard.join('|')})`)
const args = process.argv.slice(2)
const option = name => {
  const at = args.indexOf(name)
  return at < 0 ? null : args.splice(at, 2)[1]
}
const named = option('--named'), keepNames = option('--keep')
const namedPattern = named && new RegExp(named), keepPattern = keepNames && new RegExp(keepNames)
const merging = args.includes('--static')
const files = args.filter(arg => !arg.startsWith('--'))

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
})
const DRACO = 'KHR_draco_mesh_compression'

/** Does this material draw as one plain colour, with no picture, glass or other effect? */
const plain = material => material.getAlphaMode() === 'OPAQUE' && !material.getBaseColorTexture() &&
  !material.getEmissiveTexture() && !material.getNormalTexture() && !material.getOcclusionTexture() &&
  !material.getMetallicRoughnessTexture()

const lookOf = material => JSON.stringify([material.getAlphaMode(), material.getBaseColorFactor()[3],
  material.getEmissiveFactor(), material.getMetallicFactor(), material.getRoughnessFactor(), material.getDoubleSided(),
  material.getExtras()])

function triangles(primitive) {
  const position = primitive.getAttribute('POSITION')
  const indices = primitive.getIndices()
  const count = indices ? indices.getCount() : position.getCount()
  return Array.from({ length: count }, (_, i) => indices ? indices.getScalar(i) : i)
}

/** The points, normals, colours and corners of `primitive`, in the space of `matrix` (a column-major 4 x 4). */
function read(primitive, matrix) {
  const position = primitive.getAttribute('POSITION'), normal = primitive.getAttribute('NORMAL')
  const colour = primitive.getAttribute('COLOR_0')
  const m = matrix
  const flip = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) < 0
  const points = [], normals = [], colours = []
  for (let i = 0; i < position.getCount(); i++) {
    const [x, y, z] = position.getElement(i, [])
    points.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13],
      m[2] * x + m[6] * y + m[10] * z + m[14])
    const [nx, ny, nz] = normal.getElement(i, [])
    // normals of a scaled matrix need its inverse transpose; these models only rotate, move and scale all axes alike
    const px = m[0] * nx + m[4] * ny + m[8] * nz, py = m[1] * nx + m[5] * ny + m[9] * nz, pz = m[2] * nx + m[6] * ny + m[10] * nz
    const length = Math.hypot(px, py, pz) || 1
    normals.push(px / length, py / length, pz / length)
    colours.push(...(colour ? colour.getElement(i, []).slice(0, 3) : [1, 1, 1]))
  }
  const corners = triangles(primitive)
  if (flip) for (let i = 0; i < corners.length; i += 3) [corners[i + 1], corners[i + 2]] = [corners[i + 2], corners[i + 1]]
  return { points, normals, colours, corners, hasColour: Boolean(colour) }
}

for (const file of files) {
  const document = await io.read(file)
  const root = document.getRoot()
  if (root.listExtensionsUsed().some(extension => extension.extensionName.startsWith('KHR_materials_')))
    throw new Error(`${file}: material extensions are not handled`)
  const count = () => root.listMeshes().flatMap(mesh => mesh.listPrimitives()).length
  const before = { primitives: count(), materials: root.listMaterials().length }

  // buckets of primitives that may merge: those of a node on its own, or of the static nodes of one parent
  const alone = new Map(), shared = new Map()
  const add = (map, key, node, primitive) => {
    if (!map.has(key)) map.set(key, [])
    map.get(key).push({ node, primitive })
  }
  const scene = root.listScenes()[0]
  const free = node => !moved.test(node.getName()) && !keepPattern?.test(node.getName()) && Object.keys(node.getExtras()).length === 0
  // a leaf with one mesh, whose own name and ancestors' names and extras no code moves by
  const staticOf = node => {
    if (!merging || !node.getMesh() || node.listChildren().length || !free(node)) return false
    if (node.getMesh().listParents().filter(parent => parent.propertyType === 'Node').length !== 1) return false
    for (let up = node.listParents().find(parent => parent.propertyType === 'Node'); up;
      up = up.listParents().find(parent => parent.propertyType === 'Node'))
      if (!free(up)) return false
    return true
  }
  for (const node of root.listNodes()) {
    const mesh = node.getMesh()
    if (!mesh) continue
    for (const primitive of mesh.listPrimitives())
      if (staticOf(node)) add(shared, scene, node, primitive)
      else add(alone, node, node, primitive)

  }

  const flats = new Map()
  const work = [...[...alone.values()].map(entries => ({ entries })),
    ...[...shared].map(([parent, entries]) => ({ entries, parent }))]
  for (const { entries, parent } of work) {
    const groups = new Map()
    for (const entry of entries) {
      const { primitive } = entry
      const material = primitive.getMaterial()
      if (primitive.getMode() !== 4 || !primitive.getAttribute('NORMAL') || !material || !plain(material)) continue
      const key = namedPattern?.test(material.getName()) ? 'same ' + root.listMaterials().indexOf(material) :
        'flat ' + lookOf(material)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(entry)
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue
      const baked = Boolean(parent)
      const materials = [...new Set(group.map(({ primitive }) => primitive.getMaterial()))]
      const single = materials.length === 1
      const parts = group.map(({ node, primitive }) => ({ node, primitive, ...read(primitive,
        baked ? node.getWorldMatrix() : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) }))
      const points = [], normals = [], colours = [], corners = []
      for (const part of parts) {
        const offset = points.length / 3
        const [r, g, b] = single ? [1, 1, 1] : part.primitive.getMaterial().getBaseColorFactor()
        points.push(...part.points)
        normals.push(...part.normals)
        for (let i = 0; i < part.colours.length; i += 3)
          colours.push(part.colours[i] * r, part.colours[i + 1] * g, part.colours[i + 2] * b)
        for (const corner of part.corners) corners.push(corner + offset)
      }
      const look = lookOf(materials[0])
      if (!single && !flats.has(look)) flats.set(look, materials[0].clone().setName('Flat').setBaseColorFactor([1, 1, 1,
        materials[0].getBaseColorFactor()[3]]))
      const material = single ? materials[0] : flats.get(look)
      const buffer = root.listBuffers()[0]
      const accessor = (type, array, ArrayType) => document.createAccessor().setType(type).setArray(new ArrayType(array)).setBuffer(buffer)
      const merged = document.createPrimitive().setMaterial(material)
        .setAttribute('POSITION', accessor('VEC3', points, Float32Array))
        .setAttribute('NORMAL', accessor('VEC3', normals, Float32Array))
        .setIndices(accessor('SCALAR', corners, points.length / 3 > 65535 ? Uint32Array : Uint16Array))
      if (!single || parts.some(part => part.hasColour)) merged.setAttribute('COLOR_0', accessor('VEC3', colours, Float32Array))
      if (baked) {
        let node = parent.listChildren().find(child => child.getName() === 'Merged')
        if (!node) {
          node = document.createNode('Merged').setMesh(document.createMesh('Merged'))
          parent.addChild(node)
        }
        node.getMesh().addPrimitive(merged)
      } else
        // within one node: its mesh keeps the slot of the first merged primitive
        parts[0].node.getMesh().addPrimitive(merged)

      for (const { node, primitive } of parts) {
        const mesh = node.getMesh()
        mesh.removePrimitive(primitive)
        primitive.dispose()
      }
    }
  }
  for (const node of root.listNodes()) {
    const mesh = node.getMesh()
    if (mesh && !mesh.listPrimitives().length) {
      node.listParents().forEach(parent => parent.removeChild?.(node))
      node.dispose()
      mesh.dispose()
    }
  }
  await document.transform(prune({ keepLeaves: true, keepAttributes: true }))
  root.listExtensionsUsed().find(extension => extension.extensionName === DRACO)?.dispose()
  await writeFile(file, await io.writeBinary(document))
  const tris = root.listMeshes().flatMap(mesh => mesh.listPrimitives()).reduce((sum, primitive) =>
    sum + (primitive.getIndices() ?? primitive.getAttribute('POSITION')).getCount() / 3, 0)
  console.log(`${file}: primitives ${before.primitives} -> ${count()}, materials ${before.materials} -> ${root.listMaterials().length}, triangles ${tris}`)
}
