// Rebuild the material-only C-47 optimization from its preserved input.
// Run from the project root, passing a new output filename.
import assert from 'node:assert/strict'
import { copyFile, readFile, access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { join } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const source = 'assets/models/aircraft/douglas-c-47/art-source/materials-merge-before.glb'
const output = process.argv[2]
assert.ok(output, 'Pass a new output filename.')
const exists = await access(output).then(() => true, () => false)
assert.ok(!exists, 'The output must be a new file.')
const record = JSON.parse(await readFile(new URL('./c47-merge.json', import.meta.url), 'utf8'))
const input = await readFile(source)
assert.equal(createHash('sha256').update(input).digest('hex'), record.input.sha256)
await copyFile(source, output, constants.COPYFILE_EXCL)

function run(script) {
  const result = spawnSync(script.endsWith('.py') ? 'python' : process.execPath,
    script.endsWith('.py') ? ['-B', script, output] : [script, output],
    { stdio: 'inherit', windowsHide: true })
  assert.equal(result.status, 0, script)
}

run('scripts/glb-merge-materials.py')
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
})
const document = await io.read(output)
await document.transform(join({ keepMeshes: true, keepNamed: true, cleanup: false }))
document.getRoot().listExtensionsUsed().find(extension =>
  extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await io.write(output, document)
run('scripts/glb-draco.mjs')
