import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { installFakeFrames } from '../helpers/frames.js'
import GameLoop from '/core/GameLoop.js'

let frames, calls, loop

beforeEach(() => {
  frames = installFakeFrames()
  calls = []
  loop = new GameLoop((dt, t) => calls.push({ dt, t }))
})

test('stop after several frames leaves no frame scheduled', () => {
  loop.start()
  frames.step()
  frames.step()
  frames.step()
  loop.stop()

  assert.equal(frames.pending, 0)
  assert.equal(loop.isRunning, false)
})

test('start after stop runs exactly one loop with the scene callback', () => {
  loop.start()
  frames.step()
  loop.stop()
  calls = []

  loop.start()
  frames.step()
  frames.step()

  assert.equal(frames.pending, 1)
  assert.equal(calls.length, 2)
})

test('pause skips the scene and unpause does not jump in time', () => {
  loop.start()
  frames.step(16)
  frames.step(16)
  loop.pause()
  frames.step(1000)
  frames.step(1000)
  assert.equal(calls.length, 2)

  loop.unpause()
  frames.step(16)
  frames.step(16)

  assert.equal(calls.length, 4)
  assert.equal(calls[2].dt, 0)
  assert.equal(calls[3].dt, 0.016)
})

test('stopTime freezes game time while the loop goes on', () => {
  loop.start()
  frames.step(16)
  frames.step(16)
  loop.stopTime()
  frames.step(16)
  const frozen = calls.at(-1).t
  frames.step(16)
  assert.equal(calls.at(-1).t, frozen)
})

test('a scene that stops the loop during its frame schedules nothing more', () => {
  loop = new GameLoop(() => loop.stop())
  loop.start()
  frames.step()

  assert.equal(frames.pending, 0)
})

test('a loop capped at 30 frames a second runs every other frame of a 60 Hz screen, with the time between', () => {
  const capped = new GameLoop((dt, t) => calls.push({ dt, t }), { maxFps: 30 })
  capped.start()
  for (let i = 0; i < 7; i++) frames.step(1000 / 60)
  capped.stop()
  assert.equal(calls.length, 4)
  assert.ok(calls.slice(1).every(({ dt }) => Math.abs(dt - 1 / 30) < 1e-9))
})

test('a loop capped at 30 frames a second shows the frames of a 120 Hz screen evenly, however they wobble', () => {
  const capped = new GameLoop(dt => calls.push(dt), { maxFps: 30 })
  const wobble = [.4, -.5, .2, -.3, .5, -.1]
  for (let i = 1; i <= 120; i++) capped.tick(i * 1000 / 120 + wobble[i % wobble.length])
  assert.ok(calls.slice(1).every(dt => Math.abs(dt - 1 / 30) < .002), 'a frame each 33 ms, never 25')
})

test('a paused loop asks the screen for no frames, and asks one again on unpause', () => {
  loop.start()
  frames.step()
  loop.pause()
  loop.pause()
  assert.equal(frames.pending, 0)
  assert.equal(loop.isRunning, true)

  loop.unpause()
  loop.unpause()
  assert.equal(frames.pending, 1)
  frames.step()
  assert.equal(frames.pending, 1)
  assert.equal(calls.at(-1).dt, 0)
})

test('a scene that pauses during its frame is not called again until unpause', () => {
  loop = new GameLoop(() => {
    calls.push(1)
    loop.pause()
  })
  loop.start()
  frames.step()
  frames.step()
  assert.equal(calls.length, 1)
  assert.equal(frames.pending, 0)
})

test('a loop stopped while paused starts again with one frame', () => {
  loop.start()
  loop.pause()
  loop.stop()
  assert.equal(loop.isRunning, false)
  loop.start()
  assert.equal(frames.pending, 1)
})
