import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import Warplane from '/core/gameplay/bodies/aircraft/Warplane.js'
import ReturnFlight from '/scenes/ratweek/ReturnFlight.js'

const clock = { now: 0 }

/** Flies `plane` home as the scene does, frame by frame, until its flight is filmed; returns the flight. */
function flyHome(plane) {
  const camera = new THREE.PerspectiveCamera()
  const flight = new ReturnFlight(plane, camera)
  const dt = 1 / 30
  for (let frame = 0; !flight.done; frame++) {
    assert.ok(frame < 1000, 'the flight ends')
    flight.steer()
    const groundStep = flight.scroll * dt
    plane.update(dt)
    flight.film(dt, groundStep)
    assert.ok(camera.position.distanceTo(new THREE.Vector3(plane.x, plane.y, plane.z)) > 5, 'the camera never sits in the plane')
  }
  return flight
}

test('the bomber turns to the side with more room, past its limit, and flies across the valley', () => {
  const east = new Warplane({ clock, limit: 200, x: 50 })
  const height = east.y
  flyHome(east)
  assert.ok(east.x < -200, 'it flies west, out of its limit')
  assert.ok(Math.abs(east.yaw - Math.PI) < .1, 'heading west')
  assert.ok(east.y > height, 'climbing')

  const west = new Warplane({ clock, limit: 200, x: -50 })
  const flight = flyHome(west)
  assert.ok(west.x > 200 && Math.abs(west.yaw) < .1, 'it turns east')
  assert.ok(flight.scroll < 1, 'the valley no longer runs under it')
})
