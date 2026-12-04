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
  stage.add(body, view(body, { projection: stage.projection, camera: stage }))
  return body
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
