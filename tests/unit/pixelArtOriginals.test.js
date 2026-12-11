import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import originals from '../../data/pixelArt.json' with { type: 'json' }

test('every model of pixel art keeps its other look, pixel art or original, so the catalogue can show it (Osnovna)', () => {
  const missing = [...Object.entries(originals.original), ...Object.entries(originals.pixelArt)].flatMap(([pixel, original]) =>
    [pixel, original].filter(path => !existsSync(new URL(`../../assets/${path}`, import.meta.url))))
  assert.deepEqual(missing, [])
})
