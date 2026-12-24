import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { Document, NodeIO } from '@gltf-transform/core'

test('static colour merging keeps blades beneath lowercase propeller nodes while merging fixed parts', async t => {
  const folder = await mkdtemp(join(tmpdir(), 'partisan-flat-materials-'))
  t.after(async() => {
    assert.equal(dirname(resolve(folder)), resolve(tmpdir()))
    assert.ok(basename(folder).startsWith('partisan-flat-materials-'))
    await rm(folder, { recursive: true, force: true })
  })
  const document = new Document(), buffer = document.createBuffer(), scene = document.createScene()
  const material = document.createMaterial().setBaseColorFactor([.3, .4, .2, 1])
  const mesh = name => {
    const position = document.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])).setBuffer(buffer)
    const normal = document.createAccessor().setType('VEC3').setArray(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1])).setBuffer(buffer)
    const primitive = document.createPrimitive().setAttribute('POSITION', position).setAttribute('NORMAL', normal).setMaterial(material)
    return document.createNode(name).setMesh(document.createMesh(name).addPrimitive(primitive))
  }
  const propeller = document.createNode('propeller-1').setTranslation([2, 0, 0])
  propeller.addChild(mesh('blade-1')).addChild(mesh('blade-2'))
  scene.addChild(propeller).addChild(mesh('fixed-1')).addChild(mesh('fixed-2'))
  const file = join(folder, 'model.glb'), io = new NodeIO()
  await io.write(file, document)
  execFileSync(process.execPath, ['scripts/glb-merge-flat-materials.mjs', '--static', file], { cwd: resolve('.') })
  const root = (await io.read(file)).getRoot()
  const rotating = root.listNodes().find(node => node.getName() === 'propeller-1')
  assert.ok(rotating)
  assert.deepEqual(rotating.getTranslation(), [2, 0, 0])
  assert.deepEqual(rotating.listChildren().map(node => node.getName()).sort(), ['blade-1', 'blade-2'])
  assert.ok(rotating.listChildren().every(node => node.getMesh()?.listPrimitives().length === 1))
  assert.ok(root.listNodes().some(node => node.getName() === 'Merged'), 'fixed parts still merge')
})
