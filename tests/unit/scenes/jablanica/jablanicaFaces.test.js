import test from 'node:test'
import assert from 'node:assert/strict'
import { positions } from '/scenes/jablanica/positions.js'

test('no two fighters of Jablanica look the same, by body, clothes or gun', () => {
  const looks = positions.flatMap(({ fighters }) => fighters)
    .map(({ model, outfit, dress, weapon }) => [model.file, JSON.stringify(outfit), dress, weapon.model.file])
  for (const [i, look] of looks.entries())
    for (const other of looks.slice(i + 1)) assert.notDeepEqual(look, other)
})

test('the fighters of Jablanica are of two men\'s bodies and one woman\'s (owner)', () => {
  const bodies = new Set(positions.flatMap(({ fighters }) => fighters).map(({ model }) => model.file))
  assert.equal([...bodies].filter(file => file.includes('woman-')).length, 1)
  assert.equal([...bodies].filter(file => !file.includes('woman-')).length, 2)
})
