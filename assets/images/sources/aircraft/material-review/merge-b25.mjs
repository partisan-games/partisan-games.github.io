// Rebuild the B-25 elevator merge, preserving the named material slots used by its looks.
// Run from the project root, passing a new output filename.
import assert from 'node:assert/strict'
import { access, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { joinPrimitives } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const source = 'assets/models/aircraft/north-american-b-25-mitchell/art-source/materials-merge-before.glb'
const output = process.argv[2]
assert.ok(output, 'Pass a new output filename.')
assert.ok(!await access(output).then(() => true, () => false), 'The output must be a new file.')
const record = JSON.parse(await readFile(new URL('./b25-merge.json', import.meta.url), 'utf8'))
const input = await readFile(source)
assert.equal(createHash('sha256').update(input).digest('hex'), record.input.sha256)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
})
const document = await io.readBinary(input)
const elevator = document.getRoot().listMeshes().find(mesh => mesh.getName() === 'elevator')
const primitives = elevator.listPrimitives()
assert.equal(primitives.length, 2)
assert.deepEqual(primitives.map(primitive => primitive.getMaterial().getName()), ['Line03-FACES', 'Line04-FACES'])
assert.equal(primitives[0].getMaterial().getBaseColorTexture(), primitives[1].getMaterial().getBaseColorTexture())
// Both named slots select the same tailplane pixel-art map. The second slot remains used by its rudder.
primitives[1].setMaterial(primitives[0].getMaterial())
const merged = joinPrimitives(primitives)
for (const primitive of primitives) {
  elevator.removePrimitive(primitive)
  primitive.dispose()
}
elevator.addPrimitive(merged)
document.getRoot().listExtensionsUsed().find(extension =>
  extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await writeFile(output, await io.writeBinary(document), { flag: 'wx' })
const result = spawnSync(process.execPath, ['scripts/glb-draco.mjs', output],
  { stdio: 'inherit', windowsHide: true })
assert.equal(result.status, 0)
