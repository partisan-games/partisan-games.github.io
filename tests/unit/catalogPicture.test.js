import { test } from 'node:test'
import assert from 'node:assert/strict'
import { skyGradients } from '/core/constants.js'

test('a picture of the 3D stage has the sky behind it, as the browser gives the canvas\'s background', async() => {
  const { gradientStops } = await import('/catalog/Stage3D.js')
  assert.deepEqual(gradientStops('linear-gradient(rgb(148, 197, 248) 1%, rgb(166, 230, 255) 70%, rgb(177, 181, 234) 100%)'),
    [['rgb(148, 197, 248)', .01], ['rgb(166, 230, 255)', .7], ['rgb(177, 181, 234)', 1]])
  assert.deepEqual(gradientStops(skyGradients.light).map(([color]) => color), ['#94c5f8', '#a6e6ff', '#b1b5ea'])
})
