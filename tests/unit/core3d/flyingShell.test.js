import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import * as THREE from 'three'

register('../setup/ammo-node.js', import.meta.url)
const { default: FlyingShell, speedFor } = await import('/core3d/physics/FlyingShell.js')

/** Flies `shell` till it comes down, moving `step(t)` before each frame; gives its burst. */
function flyOut(shell, step = () => {}) {
  for (let t = 0; t < 10 && shell.flying; t += 1 / 60) {
    step(t)
    shell.update(1 / 60)
  }
  return shell.burst
}

test('a shell comes down on the ground at the range its speed was reckoned for', () => {
  const from = new THREE.Vector3(0, 1.6, 0), way = new THREE.Vector3(0, 0, 1)
  const shell = new FlyingShell({ groundAt: () => 0 })
  shell.launch(from, way.clone().multiplyScalar(speedFor(60, 1.6, way)))
  const { at, struck } = flyOut(shell)
  assert.equal(struck, null)
  assert.ok(Math.abs(at.z - 60) < .5 && Math.abs(at.y) < 1e-9, `it lands 60 m off: ${at.z}`)
})

test('a wall on its way stops it', () => {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 1))
  wall.position.set(0, 2.5, 30)
  const shell = new FlyingShell({ solids: () => [wall], groundAt: () => 0 })
  shell.launch(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 0, 200))
  const { at, impact } = flyOut(shell)
  assert.equal(impact.object, wall)
  assert.ok(Math.abs(at.z - 29.5) < .01)
})

test('a target in its path is struck, and one that steps out of it while the shell flies is missed', () => {
  const target = () => ({ x: 0, y: 1.5, z: 80, alive: true })
  const standing = target()
  const still = new FlyingShell({ targets: [standing], groundAt: () => 0 })
  still.launch(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 0, 200))
  assert.equal(flyOut(still).struck, standing)
  const moving = target()
  const shell = new FlyingShell({ targets: [moving], groundAt: () => 0 })
  shell.launch(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 0, 200))
  const burst = flyOut(shell, t => {
    moving.x = 8 * t
  })
  assert.equal(burst?.struck ?? null, null, 'the shell misses the target that drove aside')
})
