/** Pack compatible opaque base-colour maps into one atlas, joining within each mesh and keeping moving nodes.
 * node scripts/glb-pack-textures.mjs input.glb output.glb original.webp [--size 512] [--tile-size 128] [--preserve regex]
 * The source look and per-material source files stay usable; pixel-models.py reads the atlasSources metadata.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco, joinPrimitives, prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const at = args.indexOf(name)
  return at < 0 ? fallback : args.splice(at, 2)[1]
}
const size = Number(option('--size', 512)), tileSize = Number(option('--tile-size', 128))
const preserve = new RegExp(option('--preserve', '^$'))
const [source, target, originalTarget] = args
if (!originalTarget) throw new Error('Expected input.glb output.glb original.webp')
const before = await readFile(source)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(source), root = document.getRoot()
if (root.listSkins().length || root.listAnimations().length) throw new Error('Only static geometry with independent moving nodes is supported')
const registry = JSON.parse(await readFile('data/pixelArt.json', 'utf8'))
const modelKey = resolve(source).replaceAll('\\', '/').split('/assets/')[1]
const originals = registry.original?.[modelKey] ?? {}
const materials = root.listMaterials()
const materialSignature = material => JSON.stringify([material.getAlphaMode(), material.getDoubleSided(),
  material.getRoughnessFactor(), material.getMetallicFactor(), material.getEmissiveFactor()])
const signature = materialSignature(materials[0])
for (const material of materials) {
  if (material.getAlphaMode() !== 'OPAQUE' || materialSignature(material) !== signature ||
      material.getNormalTexture() || material.getOcclusionTexture() || material.getMetallicRoughnessTexture() ||
      material.getEmissiveTexture() || material.listExtensions().length || material.getBaseColorFactor()[3] !== 1)
    throw new Error('Materials have incompatible shading or technical maps')
  if (material.getBaseColorTextureInfo()?.listExtensions().length) throw new Error('Texture transforms require baking first')
}
const primitives = root.listMeshes().flatMap(mesh => mesh.listPrimitives())
const entries = []
for (const material of materials) {
  const own = primitives.filter(primitive => primitive.getMaterial() === material)
  if (!own.length) continue
  const low = [Infinity, Infinity], high = [-Infinity, -Infinity]
  for (const primitive of own) {
    const uv = primitive.getAttribute('TEXCOORD_0')
    if (!uv) throw new Error('All primitives must have UVs')
    for (let i = 0; i < uv.getCount(); i++) {
      const value = uv.getElement(i, [])
      for (let k = 0; k < 2; k++) {
        low[k] = Math.min(low[k], value[k])
        high[k] = Math.max(high[k], value[k])
      }
    }
  }
  const texture = material.getBaseColorTexture()
  const image = texture?.getImage() ?? Uint8Array.from(Buffer.from('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=', 'base64'))
  const originalPath = originals[material.getName()]
  entries.push({ material: material.getName(), low, high, image: Buffer.from(image).toString('base64'),
    original: originalPath ? (await readFile('assets/' + originalPath)).toString('base64') : null,
    source: originalPath ?? null, limit: preserve.test(material.getName()) ? size : tileSize })
}
const packed = spawnSync('python', ['-X', 'utf8', 'scripts/texture-atlas.py'], {
  input: JSON.stringify({ size, tileSize, gutter: 2, colors: 64, images: entries }), encoding: 'utf8', maxBuffer: 20 * 1024 * 1024,
})
if (packed.status) throw new Error(packed.stderr)
const result = JSON.parse(packed.stdout)
const atlas = document.createTexture('Atlas').setMimeType('image/webp').setImage(Buffer.from(result.image, 'base64'))
const material = document.createMaterial('Atlas').setDoubleSided(materials[0].getDoubleSided())
  .setMetallicFactor(materials[0].getMetallicFactor()).setRoughnessFactor(materials[0].getRoughnessFactor())
  .setBaseColorTexture(atlas).setExtras({ bare: [.337, .38, .337], atlasSources: { size, gutter: 2, tiles: result.tiles } })
material.getBaseColorTextureInfo().setMagFilter(9728).setMinFilter(9986).setWrapS(33071).setWrapT(33071)
const buffer = root.listBuffers()[0]
for (const primitive of primitives) {
  const old = primitive.getMaterial(), tile = result.tiles.find(tile => tile.material === old.getName())
  const uv = primitive.getAttribute('TEXCOORD_0').clone(), [x, y, width, height] = tile.rect
  const [u0, v0, du, dv] = tile.domain
  for (let i = 0; i < uv.getCount(); i++) {
    const [u, v] = uv.getElement(i, [])
    uv.setElement(i, [(x + (u - u0) / du * width) / size, (y + (v - v0) / dv * height) / size])
  }
  primitive.setAttribute('TEXCOORD_0', uv)
  const previous = primitive.getAttribute('COLOR_0'), count = primitive.getAttribute('POSITION').getCount()
  const colors = new Float32Array(count * 3), factor = old.getBaseColorFactor()
  for (let i = 0; i < count; i++) {
    const values = previous ? previous.getElement(i, []) : [1, 1, 1]
    for (let k = 0; k < 3; k++) colors[i * 3 + k] = values[k] * factor[k]
  }
  primitive.setAttribute('COLOR_0', document.createAccessor().setType('VEC3').setArray(colors).setBuffer(buffer))
  primitive.setMaterial(material)
}
for (const mesh of root.listMeshes()) {
  const own = mesh.listPrimitives()
  if (own.length < 2) continue
  const merged = joinPrimitives(own)
  own.forEach(primitive => mesh.removePrimitive(primitive))
  mesh.addPrimitive(merged)
}
// Historical `bare` extras keep unused materials alive through prune({keepExtras:true}).
materials.forEach(previous => previous.dispose())
root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await document.transform(prune({ keepLeaves: true, keepAttributes: true, keepExtras: true }),
  draco({ encodeSpeed: 0, decodeSpeed: 0, quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12, quantizeColor: 10 }))
const output = await io.writeBinary(document)
if (output.byteLength > before.byteLength) throw new Error(`Packed model would grow: ${before.byteLength} -> ${output.byteLength}`)
await writeFile(target, output, { flag: 'wx' })
await writeFile(originalTarget, Buffer.from(result.original, 'base64'), { flag: 'wx' })
console.log(JSON.stringify({ before: before.byteLength, after: output.byteLength,
  primitives: [primitives.length, root.listMeshes().reduce((count, mesh) => count + mesh.listPrimitives().length, 0)],
  materials: root.listMaterials().length, atlas: size, paletteErrors: result.errors }))
