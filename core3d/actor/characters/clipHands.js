/**
 * What the hands hold in each clip a character stands, moves or fires by, as measured on the clips (owner,
 * 2026-12-02): `longGun` both hands on a rifle, low or aimed; `machineGun` a machine gun, at the hip or aimed; `pistol`
 * both hands on a pistol; `free` nothing, the hands at the sides or swinging. A weapon of `weaponModels` lists the
 * holds whose clips fit it (`carries`); a character without one has its hands `free`.
 */
export const clipHands = Object.fromEntries(Object.entries({
  longGun: ['Rifle Idle', 'Rifle Aiming Idle', 'Woman Idle', 'Woman Idle Burst', 'Crouching Idle', 'Rifle Walk', 'Walking', 'Rifle Run',
    'Rifle Run Aim', 'Crouched Run', 'Firing Rifle', 'Fire Rifle Crouch', 'Crouch Rifle Aim'],
  machineGun: ['Machine Gun Idle', 'Machine Gun Walk', 'Machine Gun Burst', 'Machine Gun Slow Burst',
    'Crouch Aim', 'Crouch Rapid Fire'],
  pistol: ['Pistol Walk', 'Pistol Run', 'Shooting'],
  free: ['Idle', 'Standing Idle', 'Dwarf Idle', 'Injured Idle', 'Warrior Idle', 'Crouch Idle', 'Walk', 'Standard Walk',
    'Crouched Walking', 'Running', 'One Hand Sword Combo'],
}).flatMap(([hold, clips]) => clips.map(clip => [clip, hold])))

/** The states of a character whose clips show what it holds: how it stands, moves and fires. */
export const heldStates = ['idle', 'aimIdle', 'walk', 'aimWalk', 'pursue', 'run', 'aimRun', 'attack', 'attack2', 'crouch',
  'crouchAttack']

/** The holds whose clips fit what `description` holds. */
export const carriesOf = ({ twoHandedWeapon, rightHandWeapon }) => (twoHandedWeapon ?? rightHandWeapon)?.carries ?? ['free']

/** The states of `description` whose clips do not fit what it holds, each with its clip. */
export const misfits = description => heldStates
  .filter(state => description.animDict?.[state] && !carriesOf(description).includes(clipHands[description.animDict[state]]))
  .map(state => [state, description.animDict[state]])
