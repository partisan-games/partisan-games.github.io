/**
 * Compress the geometry of GLB models with Draco (`KHR_draco_mesh_compression`), which three.js decodes back to the
 * same floats: nodes, names, materials, pictures and animations stay. The precision is a 65,536th of each mesh's size
 * for points and UVs and a 4,096th for normals, finer than the default, so tiled pieces still meet and repeated
 * textures do not slide. A file that would not get smaller, holds no mesh, or shares a picture with others by its
 * `uri`, which writing would copy into it, stays as it is; `--undo` writes the
 * geometry uncompressed again, for the Python scripts, which read only plain GLB.
 *
 * node scripts/glb-draco.mjs [--undo] model.glb...
 */
import { stat } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const DRACO = 'KHR_draco_mesh_compression'
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const undo = process.argv.includes('--undo')

for (const file of process.argv.slice(2).filter(arg => arg !== '--undo')) {
  const document = await io.read(file)
  const compressed = document.getRoot().listExtensionsUsed().find(extension => extension.extensionName === DRACO)
  if (undo) {
    if (!compressed) continue
    compressed.dispose()
    await io.write(file, document)
    console.log(`${file}: uncompressed`)
    continue
  }
  const shared = document.getRoot().listTextures().some(texture => texture.getURI())
  if (compressed || shared || !document.getRoot().listMeshes().length) continue
  await document.transform(draco({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12, quantizeColor: 10,
    quantizeGeneric: 16 }))
  const before = (await stat(file)).size
  const bytes = await io.writeBinary(document)
  if (bytes.byteLength >= before) continue
  await io.write(file, document)
  console.log(`${file}: ${Math.round(before / 1024)} -> ${Math.round(bytes.byteLength / 1024)} KB`)
}
