/**
 * Every key the games listen to, with the name the controls list shows for it.
 * An action is on while any of its key codes is held.
 */
export const keys = {
  // a body that does not aim moves on either the arrows or WASD
  up: { codes: ['ArrowUp', 'KeyW'], label: '↑ or W' },
  down: { codes: ['ArrowDown', 'KeyS'], label: '↓ or S' },
  left: { codes: ['ArrowLeft', 'KeyA'], label: '← or A' },
  right: { codes: ['ArrowRight', 'KeyD'], label: '→ or D' },
  // one that aims moves on WASD and aims on the arrows, so a laptop needs no mouse (owner)
  forward: { codes: ['KeyW'], label: 'W' },
  back: { codes: ['KeyS'], label: 'S' },
  strafeLeft: { codes: ['KeyA'], label: 'A' },
  strafeRight: { codes: ['KeyD'], label: 'D' },
  turnLeft: { codes: ['ArrowLeft'], label: '←' },
  turnRight: { codes: ['ArrowRight'], label: '→' },
  lookUp: { codes: ['ArrowUp'], label: '↑' },
  lookDown: { codes: ['ArrowDown'], label: '↓' },
  // CapsLock runs while its lock is on, read from the key event, so it is not a held code
  run: { codes: [], lock: 'CapsLock', label: 'CapsLock' },
  // Space fires, so the jump is under the left hand (owner)
  jump: { codes: ['KeyE'], label: 'E' },
  brake: { codes: ['Space'], label: 'Space' },
  // the second weapon of every game: a grenade, bomb, rocket or machine gun
  attack2: { codes: ['Enter'], label: 'Enter' },
  special: { codes: ['Enter'], label: 'Enter' },
  // held, it keeps the character down (owner, 2026-12-10)
  crouch: { codes: ['ShiftLeft'], label: 'Left Shift' },
  pause: { codes: ['Escape'], label: 'Esc' },
}

/** Keys that do the same as another: the Enter by the numpad is the Enter (owner). */
const sameKeys = { NumpadEnter: 'Enter' }

/** The code of the key of `event`, the one it does the same as if there is one. */
export const keyCode = event => sameKeys[event.code] ?? event.code

/** Games pick the attack key; 'pointer' is the left mouse button. */
export const defaultAttackKey = 'Space'
export const attackLabels = { Enter: 'Enter', Space: 'Space', pointer: 'Mouse', rightPointer: 'Right click' }

/** Two players share one keyboard in Syrmian Front, Uprising in Montenegro and Partisan Squadron; the left one also aims the Uprising cannon. */
export const leftPlayerKeys = {
  left: { codes: ['KeyA'], label: 'A' },
  right: { codes: ['KeyD'], label: 'D' },
  up: { codes: ['KeyW'], label: 'W' },
  down: { codes: ['KeyS'], label: 'S' },
  shoot: { codes: ['Space'], label: 'Space' },
  bomb: { codes: ['KeyQ'], label: 'Q' },
}

export const rightPlayerKeys = {
  left: { codes: ['ArrowLeft'], label: '←' },
  right: { codes: ['ArrowRight'], label: '→' },
  up: { codes: ['ArrowUp'], label: '↑' },
  down: { codes: ['ArrowDown'], label: '↓' },
  shoot: { codes: ['Enter'], label: 'Enter' },
  bomb: { codes: ['ShiftRight'], label: 'Right Shift' },
}
