import withClips, { fighterClips, infantryClips } from '/core3d/actor/characters/withClips.js'
import { playing } from '/core3d/actor/characters/armedWith.js'
import { falls } from '/core3d/actor/characters/falls.js'

const states = [...fighterClips, 'crouchDead']

/** Kraljevo shares clips across bodies that carry their weapons in the same way. */
export default function kraljevoFighter(description, clips) {
  const { crouch } = description.animDict
  return withClips(playing(infantryClips(description), {
    crouchDead: crouch ? falls.crouched : null,
    ...clips,
  }), states)
}
