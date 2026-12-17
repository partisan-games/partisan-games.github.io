import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PropertyBinding } from 'three'
import { misspelledPart } from '/core3d/assets/partNames.js'

const models = 'assets/models'
const glbs = readdirSync(models, { recursive: true }).filter(file => file.endsWith('.glb'))

test('a part spelled otherwise than the game looks for it is found as the part it means', () => {
  assert.equal(misspelledPart('PILOT'), 'pilot')
  assert.equal(misspelledPart('Wheel-1-left'), 'wheel-')
  assert.equal(misspelledPart('Rudder-2'), 'rudder')
  for (const name of ['pilot', 'wheel-1-left', 'rudder-2', 'gear-1', 'Rudder_23', 'Gun_Gun_0', 'body'])
    assert.equal(misspelledPart(name), null, name)
})

test('every model names the parts the game moves as the game looks for them', () => {
  const wrong = glbs.flatMap(file => {
    const bytes = readFileSync(join(models, file)), length = bytes.readUInt32LE(12)
    const { nodes = [] } = JSON.parse(bytes.subarray(20, 20 + length))
    return nodes.map(node => PropertyBinding.sanitizeNodeName(node.name ?? ''))
      .filter(misspelledPart).map(name => `${file}: ${name} for ${misspelledPart(name)}`)
  })
  assert.deepEqual(wrong, [])
})
