import { test } from 'node:test'
import assert from 'node:assert/strict'
import DrawnPixels from '/core/DrawnPixels.js'

/** Plays `seconds` at `fps` and gives the ratio at the end. */
const play = (pixels, seconds, fps) => {
  for (let i = 0; i < seconds * fps; i++) pixels.frame(1 / fps)
  return pixels.ratio
}

test('a device that holds 30 frames a second keeps its sharp picture, with a short hitch too', () => {
  const pixels = new DrawnPixels(1.5)
  assert.equal(play(pixels, 60, 30), 1.5)
  for (let i = 0; i < 20; i++) {
    pixels.frame(.2)
    play(pixels, 5, 30)
  }
  assert.equal(pixels.ratio, 1.5)
})

test('a device that does not keep up draws fewer pixels, step by step, until it does, and never under one', () => {
  const pixels = new DrawnPixels(1.5)
  assert.equal(play(pixels, 2, 16), 1.5, 'not at once')
  assert.equal(play(pixels, 1, 16), 1.25)
  assert.equal(play(pixels, 60, 30), 1.25, 'it keeps up now')
  assert.equal(play(pixels, 60, 15), 1)
  assert.equal(play(new DrawnPixels(2), 4, 20), 1.5, 'a dense computer screen too')
  assert.equal(play(new DrawnPixels(1), 60, 10), 1)
})

test('time the page spent out of sight is not taken for slowness', () => {
  const pixels = new DrawnPixels(1.5)
  for (let i = 0; i < 20; i++) {
    pixels.frame(30)
    pixels.frame(0)
  }
  assert.equal(pixels.ratio, 1.5)
})
