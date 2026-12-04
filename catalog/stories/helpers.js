import Fighter, { fighter } from '/core/gameplay/bodies/aircraft/Fighter.js'

/** Turns the stage to a world seen from above: the ground fills the whole view, and the blocks move all over it. */
export const fromAbove = stage => {
  stage.groundY = 0
}

/** The yaw of a block seen from the side that faces `way`: 1 right, -1 left. */
export const yawOf = way => way < 0 ? Math.PI : 0

/**
 * A fighter of `kind` flying level at the height of the stand-in, the way it faces, whose bullets hit the stand-in;
 * `view(body, views)` draws it.
 */
export function levelFighter(stage, way, { kind, view }) {
  const body = new Fighter({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: stage.dummy.y,
    clock: stage.session.clock, targets: [stage.dummy] })
  body.face(way)
  body.steer(way * fighter.speed, 0)
  body.setState('idle')
  stage.add(body, view(body, { projection: stage.projection, camera: stage }))
  flightInPlace(stage, body)
  return body
}

/**
 * A plane in the catalogue flies on in place at rest (`idle`), its propeller turning, and across the stage as it moves
 * (owner, 2026-12-04). One whose game moves the world past it instead flies on its way at `ways[state]()` metres a
 * second in the states `ways` names.
 */
export function flightInPlace(stage, body, ways = {}) {
  let held = null
  stage.add({
    update(dt) {
      const heading = { x: Math.cos(body.yaw), z: -Math.sin(body.yaw) }
      if (body.state === 'idle') {
        held ??= { x: body.x, z: body.z }
        const ahead = (body.x - held.x) * heading.x + (body.z - held.z) * heading.z
        body.x -= heading.x * ahead
        body.z -= heading.z * ahead
      } else held = null
      const speed = ways[body.state]?.() ?? 0
      body.x += heading.x * speed * dt
      body.z += heading.z * speed * dt
    },
  })
}

/** Puts `block` on the stage and gives it back. */
export const put = (stage, block) => {
  stage.add(block)
  return block
}

/** A soldier drawn both walking and running walks or runs at the catalogue's command, at `speeds` metres a second. */
export const walksAndRuns = (body, speeds) => {
  body.acts = ['walk', 'run']
  body.act = name => {
    if (!body.alive || !body.acts.includes(name)) return
    body.speed = speeds[name]
    body.setState('move')
  }
}
