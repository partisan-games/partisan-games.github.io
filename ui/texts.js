/** The texts the UI of every game shows the player; `scenes/texts.js` lists them with the games' own. */
export const uiTexts = {
  // any game, on a phone held upright: every game is played lying sideways (owner, 2026-11-30), with a way back to
  // the menu without turning it (owner)
  turnPhone: 'Change your device orientation.',
  back: 'Back',
  shootHint: 'Tap anywhere on the screen to shoot.',
  // once the day's tokens are spent: on a paid game's cabinet in place of INSERT COIN, and in the window of a paid
  // game opened by its link, whose buttons are greyed out
  noCoins: 'No coins left. Come back tomorrow. Coins reset every day.',
  // the button that skips the picture a game begins with, for one who has seen it
  skipIntro: 'Skip intro',
  // under Start on a computer: the browser's own full screen, which Esc does not leave, so Esc still pauses
  fullScreenHint: 'F11: full screen',
  // on the home page of a touch screen: the page added to the home screen opens full screen (manifest.webmanifest)
  installHint: {
    // Safari's steps, with its buttons drawn where {share} and {more} stand: many do not know which button is Share,
    // and since iOS 26 it hides under the page menu beside the address (Apple Support, "Open as web app")
    appleTitle: 'Add to Home Screen:',
    appleSteps: [
      'Tap {share} Share. On iOS 26 it is under {more} next to the address.',
      'Choose Add to Home Screen.',
      'Keep Open as Web App on.',
    ],
    offer: 'Play full screen from your home screen.',
    add: 'Add to Home Screen',
    close: 'Close',
  },
  // the button on the report's paper that turns its typing sound off and on again
  reportSoundOff: 'Typing sound off',
  reportSoundOn: 'Typing sound on',
  // what each key does, in the controls list of every game, one wording for one action (owner, 2026-11-30)
  controls: {
    left: 'left', right: 'right', forward: 'forward', backward: 'backward', up: 'up', down: 'down',
    strafeLeft: 'strafe left', strafeRight: 'strafe right', run: 'run', jump: 'jump', sneak: 'sneak', brake: 'brake',
    attack: 'attack', shoot: 'shoot', machineGun: 'machine gun', bomb: 'bomb', grenade: 'grenade', rocket: 'rocket',
    takeWeapon: 'take weapon', chargeAndFire: 'hold to charge, release to fire',
    raiseBarrel: 'raise the barrel', lowerBarrel: 'lower the barrel', turret: 'turn the turret',
  },
}
