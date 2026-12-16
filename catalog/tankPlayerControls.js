import { playerControls } from './playerControls.js'
import { icons } from '/core/io/icons.js'
import { aimTurrets } from './turretKeys.js'

const bindings = Object.fromEntries(['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
  .map(code => [code, { codes: [code] }]))

/** Shared catalogue tank controls: arrows aim, WASD drives and Space fires. */
export function tankKeys(body, input, turrets = []) {
  let heldBefore = false
  return {
    update(dt) {
      if (body.dead) return
      // Input's directional getters combine WASD and arrows; separate bindings keep driving and aiming apart.
      const key = code => Boolean(input.keyboard?.isDown(bindings[code]))
      const ahead = Number(key('KeyW')) - Number(key('KeyS'))
      const turn = Number(key('KeyA')) - Number(key('KeyD'))
      const held = Boolean(ahead || turn)
      // MOVE remains a catalogue preview. Releasing a movement key stops manual driving instead of latching MOVE.
      body.steer({ ahead: held || heldBefore ? ahead : body.state === 'move' ? 1 : 0, turn })
      heldBefore = held
      if (input.attack) body.attack()
      const traverse = Number(Boolean(key('ArrowLeft') || input.screen?.left || input.strafeLeft))
        - Number(Boolean(key('ArrowRight') || input.screen?.right || input.strafeRight))
      const lift = Number(Boolean(key('ArrowUp') || input.screen?.up)) - Number(Boolean(key('ArrowDown') || input.screen?.down))
      aimTurrets(turrets, traverse, lift, dt)
    },
    end: () => input.end?.(),
  }
}

export default function tankPlayerControls(stage, body, turrets) {
  playerControls(stage, input => tankKeys(body, input, turrets), {
    attackKey: 'Space', buttonDict: { attack: icons.shoot },
  })
}
