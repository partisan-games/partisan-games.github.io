import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { planes } from '/scenes/ratweek/startScreen.js'

// the planes a player flies, turned as the game turns them: nose along -z, up +y, so the plane's right is +x
async function surfacesOf(id) {
  const { description: { model } } = await import(`/core3d/actor/aircraft/${id}.js`)
  const bytes = await readFile(new URL(`../../../../assets/models/${model.file}`, import.meta.url))
  const { nodes, scenes } = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)))
  const surfaces = {}
  const walk = (index, parent) => {
    const { name, matrix, translation = [0, 0, 0], rotation = [0, 0, 0, 1], scale = [1, 1, 1], children = [] } = nodes[index]
    const local = matrix ? new Matrix4().fromArray(matrix)
      : new Matrix4().compose(new Vector3(...translation), new Quaternion(...rotation), new Vector3(...scale))
    const world = parent.clone().multiply(local)
    if (/^(aileron-(left|right)|elevator|rudder(-2)?)$/.test(name)) surfaces[name] = world
    for (const child of children) walk(child, world)
  }
  for (const root of scenes[0].nodes) walk(root, new Matrix4().makeRotationY(model.angle ?? 0))
  return surfaces
}

const hingeOf = world => new Vector3(1, 0, 0).transformDirection(world)

for (const { id } of planes)
  test(`${id}: each aileron lies on its own side, and a positive deflection lowers a trailing edge and turns a rudder right`, async() => {
    const surfaces = await surfacesOf(id)
    assert.deepEqual(['aileron-left', 'aileron-right', 'elevator', 'rudder'].filter(name => !surfaces[name]), [])
    assert.ok(new Vector3().setFromMatrixPosition(surfaces['aileron-right']).x > 0)
    assert.ok(new Vector3().setFromMatrixPosition(surfaces['aileron-left']).x < 0)
    // a turn about a hinge pointing right takes the trailing edge (+z) down; one about a hinge pointing up takes it right
    for (const name of ['aileron-left', 'aileron-right', 'elevator']) assert.ok(hingeOf(surfaces[name]).x > .7, name)
    for (const name of ['rudder', 'rudder-2'].filter(name => surfaces[name])) assert.ok(hingeOf(surfaces[name]).y > .7, name)
  })

