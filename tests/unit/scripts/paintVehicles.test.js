import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

test('every model the paint script colours is still in the project, so a model taken out does not stop the script', () => {
  const script = readFileSync(new URL('../../../scripts/paint-vehicles.py', import.meta.url), 'utf8')
  const paths = [...new Set(script.match(/(?<=['"])assets\/models\/[^'"{}]+\.(glb|fbx)(?=['"])/g))]
  assert.ok(paths.length > 50)
  assert.deepEqual(paths.filter(path => !existsSync(new URL(`../../../${path}`, import.meta.url))), [])
})
