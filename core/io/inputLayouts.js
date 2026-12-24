import { icons } from './icons.js'
import { attackLabels } from './keys.js'

/**
 * The input each kind of player actor is driven with, in its game and in the catalog alike: the key that attacks and
 * the buttons on the screen; a first-person player looks round with the mouse or a finger. The Potez and the warplane drop a bomb on their `bombKey`, Enter, or the 💣 button.
 */
export const inputLayouts = {
  warplane: { attackKey: 'Space', buttonDict: { attack: icons.shoot, special: icons.bomb }, bombKey: attackLabels.Enter },
  grenadier: { attackKey: 'Space', buttonDict: { attack: icons.grenade } },
  boat: { attackKey: 'Space', buttonDict: { attack: icons.shoot, attack2: icons.rocket } },
  potez: { attackKey: 'Space', buttonDict: { attack: icons.shoot, special: icons.bomb }, bombKey: attackLabels.Enter },
  // A short touch fires, and so does a held button over the ring, while the right thumb drags to aim. Space fires, and
  // the mouse button too in mouse mode.
  firstPerson: { useKeyboard: true, attackKey: ['Space', 'pointer'], touchPressesPointer: false, tapToAttack: true, toggleRun: true,
    leftFire: true, screenArrowsStrafe: true },
  // a plane flown by its stick (FreePlaneKeys): the ring raises its nose and banks it, the buttons fire and drop a bomb;
  // the throttle and Kozara's early return stay on the keyboard: it flies level on its own and turns home once its bombs
  // are gone (owner)
  freePlane: { useKeyboard: true, screenArrowsStrafe: true, buttonDict: { attack: icons.shoot, attack2: icons.bomb } },
  fighterBomber: { attackKey: 'Space', buttonDict: { attack: icons.shoot, special: icons.bomb } },
  // a tank or a mortar: the joystick drives it and raises its barrel; letting go of the button fires
  groundGun: { buttonDict: { attack: icons.shoot } },
}
