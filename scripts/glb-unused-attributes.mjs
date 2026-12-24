/**
 * Drop what three.js uploads to the graphics card but no material of a part reads: the second and later UV sets
 * (`TEXCOORD_1`...) no picture reads, and the tangents of a part without a normal map. The first UV set stays, as a
 * picture the game puts on a model later reads it. Works on plain GLB, as the Python scripts:
 * `node scripts/glb-draco.mjs --undo` before and `glb-draco.mjs` after.
 *
 * node scripts/glb-unused-attributes.mjs model.glb...
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)

/** The texture infos of `property`, by each of its getters `get…TextureInfo`, as `getNormalTextureInfo`. */
function textureInfos(property) {
  const getters = new Set()
  for (let type = Object.getPrototypeOf(property); type; type = Object.getPrototypeOf(type))
    for (const name of Object.getOwnPropertyNames(type)) if (/^get\w*TextureInfo$/.test(name)) getters.add(name)
  return [...getters].map(getter => property[getter]()).filter(Boolean)
}

/** The UV sets its pictures and externally selected looks read. */
function setsRead(material) {
  if (!material) return new Set()
  const infos = [material, ...material.listExtensions()].flatMap(textureInfos)
  return new Set([...infos.map(info => info.getTexCoord()), ...material.getExtras().uvChannels ?? []])
}

for (const file of process.argv.slice(2)) {
  const document = await io.read(file)
  let dropped = 0
  for (const mesh of document.getRoot().listMeshes()) for (const primitive of mesh.listPrimitives()) {
    const material = primitive.getMaterial(), read = setsRead(material)
    for (const semantic of primitive.listSemantics()) {
      const set = Number(semantic.match(/^TEXCOORD_(\d+)$/)?.[1])
      const unused = set > 0 ? !read.has(set) : semantic === 'TANGENT' && !material?.getNormalTexture()
      if (!unused) continue
      const accessor = primitive.getAttribute(semantic)
      primitive.setAttribute(semantic, null)
      if (!accessor.listParents().some(parent => parent !== document.getRoot())) accessor.dispose()
      dropped++
    }
  }
  if (!dropped) continue
  await io.write(file, document)
  console.log(`${file}: ${dropped} attributes dropped`)
}
