/** The two shots a barrel or a rifle moves between: level and raised, which `aimUp` and `aimDown` step through. */
const aimed = ['straight', 'up']

/**
 * The states a plane passes through on its own, which no button sets: pulling away, flown by keys and falling; the
 * catalog and the readiness report leave them out.
 */
export const ownStates = ['extend', 'flown', 'falling']

/**
 * Give a single attack one entry; several aimed attacks replace its generic entry. A block that aims `straight` and
 * `up` keeps its attack and moves its barrel between them instead (`barrel`).
 */
export function attackControls(block) {
  const states = block.states ?? []
  const animations = Object.keys(block.anim?.actions ?? {})
  const acts = block.acts ?? []
  const shots = Object.keys(block.shots ?? {})
  const manual = shots.filter(name => !block.shots[name].automatic)
  const barrel = aimed.every(name => manual.includes(name))
  const state = states.includes('attack')
  const animation = animations.includes('attack')
  const specific = !barrel && manual.length > 1
  return {
    states: states.filter(name => !ownStates.includes(name) && (!specific || name !== 'attack')
      && !(name === 'move' && acts.includes('walk') && acts.includes('run'))),
    // an animation the block also does as an act is that act's button alone
    animations: animations.filter(name => name === 'attack' ? !specific && !state : !acts.includes(name)),
    acts: acts.filter(name => name !== 'attack' || (!specific && !state && !animation)),
    shots: shots.filter(name => !(barrel && aimed.includes(name)) && !(manual.length === 1 && state && name === manual[0])),
    barrel,
    primary: ['straight', 'down', 'drop'].find(name => manual.includes(name)) ?? manual[0],
  }
}
