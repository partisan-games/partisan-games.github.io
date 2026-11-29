import Input from '/core/io/Input.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import { attackControls } from './attackControls.js'

/** The share of the way from the level shot to the raised one that the barrel turns in a second. */
const turnSpeed = .7

/**
 * The standard controls of a block that has none of its game's own, so every soldier can be tried by hand (owner,
 * 2026-11-29): a 3D character walks, turns and attacks as `CharacterKeys` lead it; a block seen from the side walks left
 * and right with the arrows if it can, turns its barrel or rifle up and down between its level shot (`straight`) and
 * its raised one (`up`) if it has both, and attacks on the attack key where it points. The screen always shows all four
 * arrows, as a standard joystick (owner, 2026-11-29). The stage runs the controls, and the story's end takes them off
 * the page. Gives its barrel, or null.
 */
export default function standardControls(stage, block) {
  if (typeof block.steer === 'function' && block.acts) {
    const input = new Input({ useJoystick: true })
    stage.controllers.push(new CharacterKeys(block, input))
    stage.session.scope.add(() => input.end())
    return null
  }
  const walks = typeof block.face === 'function' && Boolean(block.states?.includes('move'))
  const barrel = attackControls(block).barrel ? { raised: 0, aim: () => aimBarrel(block, barrel.raised) } : null
  if (!walks && !barrel) return null
  const input = new Input({ useJoystick: true })
  let walking = false
  stage.controllers.push({
    update(dt) {
      const way = Number(input.right) - Number(input.left)
      if (walks && way && block.alive) {
        block.face(way)
        if (block.state !== 'move') block.setState('move')
        walking = true
      } else if (walking) {
        if (block.state === 'move') block.setState('idle')
        walking = false
      }
      const turn = Number(input.up) - Number(input.down)
      if (barrel && turn) {
        // a soldier shows his aim as it turns
        if ('aiming' in block) block.aiming = true
        barrel.raised = Math.min(1, Math.max(0, barrel.raised + turn * turnSpeed * dt))
        barrel.aim()
      }
      if (input.attack && block.states?.includes('attack') && block.state !== 'attack') {
        barrel?.aim()
        block.setState('attack')
      }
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
