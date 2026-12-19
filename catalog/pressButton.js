import { attackControls } from './attackControls.js'

/** Aims `block` at the point of its `shot`, ahead of it the way it faces. */
function aim(block, shot) {
  const { x, y, z = 0 } = block.shots[shot]
  block.aimAt({ x: block.x + block.forward * x, y: block.y + y, z: (block.z ?? 0) + z })
}

/** A tenth of its health off a block that can be hit, to show it damaged after a few. */
const hitShare = .1

/**
 * What a state, act, hit or shot button of the panel does to `block`, by the button's `state`, `act` or `shot`: a block
 * set to fire fires where its `barrel` points, or else first aims at its straight shot; a shot button aims there and
 * fires, unless its gun fires on its own once aimed, as an observer's, so the block's other guns keep quiet.
 */
export default function pressButton(block, { state, act, shot, hit }, barrel) {
  if (hit !== undefined) return block.takeHit(block.health.maximum * hitShare)
  if (state === 'attack') {
    const { primary } = attackControls(block)
    if (barrel) barrel.aim()
    else if (primary) aim(block, primary)
  }
  if (state) block.setState(state)
  if (act) block.act(act)
  if (!shot) return
  aim(block, shot)
  if (!block.shots[shot].automatic) block.setState('attack')
}

/**
 * Whether the button of a state, act or hit shows `block` doing it now, so it stays pressed while the animation lasts
 * (owner): a state while the block is in it, but attack not while it swings another act; crouch, aim and jump while it
 * is down, aiming or off the ground; walk and run while it moves at that gait; another act while it swings that act;
 * hit while it reels, or while its `view` draws it hit.
 */
export function isPressed(block, { state, act, hit }, view) {
  const swing = block.swing?.kind
  if (state) return block.state === state && !(state === 'attack' && swing && swing !== 'attack')
  if (act === 'crouch') return Boolean(block.crouched)
  if (act === 'aim') return Boolean(block.aiming)
  if (act === 'jump') return Boolean(block.airborne)
  if (act === 'walk' || act === 'run') return block.state === 'move' && block.gait === act
  if (act) return swing === act
  return hit !== undefined && (block.hurt > 0 || block.state === 'hit' || /hit/i.test(view?.animation?.name ?? ''))
}
