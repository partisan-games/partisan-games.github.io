import Input from '/core/io/Input.js'

/** The share of the way from the level shot to the raised one that the barrel turns in a second. */
const turnSpeed = .7

/**
 * The standard controls of a block whose barrel or rifle aims between a level shot (`straight`) and a raised one
 * (`up`), as in its games: the up and down keys and arrows on the screen turn it, and its attack fires where it points
 * (owner, 2026-11-29). The stage runs the controls, and the story's end takes them off the page.
 */
export default function barrelControls(stage, block) {
  const input = new Input({ useJoystick: true })
  const barrel = { raised: 0, aim: () => aimBarrel(block, barrel.raised) }
  stage.controllers.push({
    update(dt) {
      const turn = Number(input.up) - Number(input.down)
      if (!turn) return
      barrel.raised = Math.min(1, Math.max(0, barrel.raised + turn * turnSpeed * dt))
      barrel.aim()
    },
  })
  stage.session.scope.add(() => input.end())
  return barrel
}

/** Aims `block` the share `raised` of the way from its level shot to its raised one, ahead of it the way it faces. */
function aimBarrel(block, raised) {
  const { straight, up } = block.shots
  const between = (from = 0, to = 0) => from + (to - from) * raised
  block.aimAt({ x: block.x + block.forward * between(straight.x, up.x), y: block.y + between(straight.y, up.y),
    z: (block.z ?? 0) + between(straight.z, up.z) })
}
