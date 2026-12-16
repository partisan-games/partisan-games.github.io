/** Give each painted face room to show texture, retaining the old positions, normals, colors and indices' topology. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco, prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const [source, work, output] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(source)
const root = document.getRoot()
const { lookup, painted, grilles } = JSON.parse(await readFile(join(work, 'palette.json'), 'utf8'))
const paletteCell = (u, v) => {
  const pixel = (value, size) => Math.min(size - 1, Math.max(0, Math.floor(value * size)))
  return lookup[pixel(v, lookup.length)][pixel(u, lookup[0].length)]
}

const entries = root.listNodes().flatMap(node => (node.getMesh()?.listPrimitives() ?? []).map(part => {
  const positions = part.getAttribute('POSITION'), world = node.getWorldMatrix(), points = []
  for (let i = 0; i < positions.getCount(); i++) {
    const [x, y, z] = positions.getElement(i, [])
    points.push([0, 1, 2].map(axis => world[axis] * x + world[axis + 4] * y + world[axis + 8] * z + world[axis + 12]))
  }
  return { name: node.getName(), part, points }
}))
const whole = entries.flatMap(({ points }) => points)
const normalize = points => {
  const min = [0, 1, 2].map(axis => Math.min(...points.map(point => point[axis])))
  const max = [0, 1, 2].map(axis => Math.max(...points.map(point => point[axis])))
  return (point, axis) => (point[axis] - min[axis]) / (max[axis] - min[axis])
}
const mapped = normalize(whole)
const panels = {
  deck: [0, 0, 256, 256],
  side: [256, 0, 256, 256],
  turret: [0, 256, 256, 256],
  front: [256, 256, 256, 128],
}
const hullPanels = { '0': 'side', '1': 'deck', '2': 'front' }

for (const { name, part, points } of entries) {
  const local = normalize(points)
  const runningGear = name === 'Tracks_Material_0'
  const across = points.map(point => Math.abs(point[0]))
  const inner = Math.min(...across), outer = Math.max(...across)
  const oldUv = part.getAttribute('TEXCOORD_0').getArray()
  const attributes = part.listSemantics().filter(name => name !== 'TEXCOORD_0')
    .map(name => ({ name, accessor: part.getAttribute(name), values: [] }))
  const original = part.getIndices().getArray(), indices = [], uv = [], first = new Map()
  for (let i = 0; i < original.length; i += 3) {
    const triangle = [...original.slice(i, i + 3)]
    const [a, b, c] = triangle.map(vertex => points[vertex])
    const u = b.map((value, axis) => value - a[axis]), v = c.map((value, axis) => value - a[axis])
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const magnitudes = normal.map(Math.abs)
    const cell = paletteCell(triangle.reduce((sum, j) => sum + oldUv[j * 2], 0) / 3,
      triangle.reduce((sum, j) => sum + oldUv[j * 2 + 1], 0) / 3)
    const engineGrille = name === 'Hull_Material_0' && cell === grilles
    const axis = engineGrille ? 1 : magnitudes.indexOf(Math.max(...magnitudes))
    let panel
    if (runningGear) {
      // Only the belt reaches the outer edge, including on its top, underside and ends.
      const tread = axis !== 0 && triangle.some(vertex => across[vertex] > outer - .024)
      panel = tread ? 'tread' : 'runningSide'
    }
    if (engineGrille) panel = 'deck'
    if (painted.includes(cell)) {
      if (name === 'Hull_Material_0' && (axis === 0 || normal[axis] > 0)) panel = hullPanels[axis]
      if (name === 'turret' && axis === 1 && normal[1] > 0) panel = 'turret'
    }
    const [horizontal, vertical] = [[2, 1], [0, 2], [0, 1]][axis]
    for (const vertex of triangle) {
      const key = `${vertex}/${panel ?? axis}/${cell}`
      if (!first.has(key)) {
        first.set(key, uv.length / 2)
        const point = points[vertex]
        if (panel === 'runningSide') {
          uv.push((257 + (1 - local(point, 2)) * 254) / 512,
            (449 + (1 - local(point, 1)) * 42) / 512)
        } else if (panel === 'tread') {
          const width = (across[vertex] - inner) / (outer - inner)
          uv.push((257 + (1 - local(point, 2)) * 254) / 512, (494 + width * 16) / 512)
        } else if (panel) {
          const [x, y, width, height] = panels[panel]
          const s = local(point, horizontal)
          uv.push((x + 8 + (axis === 0 ? 1 - s : s) * (width - 16)) / 512,
            (y + 8 + (1 - local(point, vertical)) * (height - 16)) / 512)
        } else {
          uv.push(((cell % 8) * 32 + 258 + mapped(point, horizontal) * 28) / 512,
            (Math.floor(cell / 8) * 32 + 386 + (1 - mapped(point, vertical)) * 28) / 512)
        }
        for (const { accessor, values } of attributes) values.push(...accessor.getElement(vertex, []))
      }
      indices.push(first.get(key))
    }
  }
  for (const { name, accessor, values } of attributes) {
    const array = accessor.getArray()
    const raw = accessor.getNormalized() ? new Float32Array(values) : new array.constructor(values)
    part.setAttribute(name, document.createAccessor().setType(accessor.getType()).setArray(raw).setBuffer(accessor.getBuffer()))
  }
  const buffer = part.getIndices().getBuffer()
  part.setIndices(document.createAccessor().setType('SCALAR').setArray(new Uint16Array(indices)).setBuffer(buffer))
  part.setAttribute('TEXCOORD_0', document.createAccessor().setType('VEC2').setArray(new Float32Array(uv)).setBuffer(buffer))
}

const map = root.listMaterials()[0].getBaseColorTexture()
map.setImage(await readFile(join(work, 'atlas.webp')))
root.listMaterials()[0].getBaseColorTextureInfo().setMagFilter(9728).setMinFilter(9984)
root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression').dispose()
await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true, keepExtras: true }),
  draco({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12,
  quantizeColor: 10, quantizeGeneric: 16 }))
await io.write(output, document)
