/** The texts the UI of every game shows the player; `scenes/texts.js` lists them with the games' own. */
export const uiTexts = {
  // any game, on a phone held upright: every game is played lying sideways (owner, 2026-11-30), with a way back to
  // the menu without turning it (owner)
  turnPhone: 'Change your device orientation.',
  back: 'Back',
  shootHint: 'Tap anywhere on the screen to shoot.',
  // once the day's tokens are spent: on a paid game's cabinet in place of INSERT COIN, and in the window of a paid
  // game opened by its link, whose buttons are greyed out
  noCoins: 'No coins left. Come back tomorrow.',
  // the button that skips the picture a game begins with, for one who has seen it
  skipIntro: 'Skip intro',
  // under Start on a computer: the browser's own full screen, which Esc does not leave, so Esc still pauses
  fullScreenHint: 'F11: full screen',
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
