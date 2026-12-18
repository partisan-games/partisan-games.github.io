import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { tracks, trackPlacements } from '/scenes/kozara/tracks.js'
import { strip } from '/scenes/kozara/strip.js'

test('the pieces of track lie along the railway, one every piece length, each turned along it', () => {
  const land = { heightAt: () => 5 }
  const placements = trackPlacements(land, { x: 0, z: 0 }, { x: 0, z: -1000 })
  assert.equal(placements.length, Math.ceil(1000 / tracks.piece - .5))
  const at = new Vector3(), turn = new Quaternion(), size = new Vector3()
  placements[1].decompose(at, turn, size)
  assert.ok(Math.abs(at.x) < 1e-9 && Math.abs(at.z + tracks.piece * 1.5) < 1e-9 && at.y === 5 + strip.lift + tracks.over, 'on top of the bed')
  const along = new Vector3(0, 0, 1).applyQuaternion(turn)
  assert.ok(Math.abs(Math.abs(along.z) - 1) < 1e-9, 'its rails run along the line')
})
