import test from 'node:test'
import assert from 'node:assert/strict'
import { positions } from '/scenes/jablanica/positions.js'

test('no two fighters of Jablanica look the same', () => {
  const looks = positions.flatMap(({ fighters }) => fighters)
    .map(({ model, outfit, dress }) => [model.file, JSON.stringify(outfit), dress])
  for (const [i, look] of looks.entries())
    for (const other of looks.slice(i + 1)) assert.notDeepEqual(look, other)
})
