/** Consolidate compatible faces within each wheel; preserve independent motion and all art. */
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, joinPrimitives, prune, weld } from '@gltf-transform/functions'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
for (const path of process.argv.slice(2)) {
  const document = await io.read(path)
  const meshes = new Set(document.getRoot().listNodes()
    .filter(node => node.getName().startsWith('wheel-')).map(node => node.getMesh()).filter(Boolean))
  for (const mesh of meshes) {
    const byMaterial = new Map()
    for (const part of mesh.listPrimitives()) {
      const material = part.getMaterial()
      if (!byMaterial.has(material)) byMaterial.set(material, [])
      byMaterial.get(material).push(part)
    }
    for (const parts of byMaterial.values()) {
      if (parts.length < 2) continue
      const joined = joinPrimitives(parts)
      parts.forEach(part => {
        mesh.removePrimitive(part)
        part.dispose()
      })
      mesh.addPrimitive(joined)
    }
  }
  await document.transform(weld(), dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH] }),
    prune({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH], keepAttributes: true, keepExtras: true }))
  await io.write(path, document)
  console.log(path, meshes.size, 'independent wheels consolidated')
}
