import { test } from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import atlasFrame from '/core/actor/sprites/atlasFrame.js'
import { grenadierArt, grenadier2Art } from '/core/actor/soldiers/grenadierArt.js'

/** The row below the lowest drawn pixel of each frame of an atlas `part`, as its sprite stands it on the ground. */
async function feetRows({ src, width, height, gutter }) {
  const { data, info } = await sharp(`assets/images/${src}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const rows = new Set()
  for (let row = 0; row * (height + 2 * gutter) < info.height; row++)
    for (let column = 0; column * (width + 2 * gutter) < info.width; column++) {
      const [x0, y0] = atlasFrame(width, height, column, row, gutter)
      let feet = 0
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
          if (data[((y0 + y) * info.width + x0 + x) * 4 + 3]) feet = y + 1
      if (feet) rows.add(feet)
    }
  return [...rows]
}

test('the grenadier stands on the ground: the bottom of his body box is where his boots are drawn', async() => {
  for (const art of [grenadierArt, grenadier2Art])
    for (const part of [art, ...art.parts])
      assert.deepEqual(await feetRows(part), [part.bounds[3]], part.src)
})
