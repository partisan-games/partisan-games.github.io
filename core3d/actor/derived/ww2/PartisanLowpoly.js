import { AnimationClip, QuaternionKeyframeTrack } from 'three'
import { rifle } from '/core3d/actor/weaponModels.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import shapeSavoBlouse from './savoBlouse.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'
const animDict = {
  idle: 'Rifle Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run',
  attack: 'Firing Rifle',
  // jump: 'Jump Forward',
  // special: 'Toss Grenade',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: falls.standing,
  crouchDead: falls.crouched,
}

const meshModel = { file: 'partisan-lowpoly/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/', size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
const savoPixelMaps = {
  'army.green': 'partisan-lowpoly/savo-pixel-art/uniform.webp',
  skin: 'partisan-lowpoly/savo-pixel-art/face-portret-1943.webp',
  brown: 'partisan-lowpoly/savo-pixel-art/hair-and-leather.webp',
  // the same trousers, with their folds, under either blouse
  'navy.blue': 'partisan-lowpoly/savo-pixel-art/trousers-folds.webp',
}
/**
 * Sava's pixel art clothes, `clothes` the maps by material in place of his olive ones: his blouse closed at the back,
 * and his clothes seen from both sides, as his sleeves open in a step (owner, 2026-12-03).
 */
export const savaPixel = clothes => pixelOutfit({ ...savoPixelMaps, ...clothes },
  { untinted: true, bothSides: true, shape: shapeSavoBlouse })

/** His previous face, kept for comparison with the approved default portrait of 1943. */
export const savaOriginalFace = pixelOutfit({ skin: 'partisan-lowpoly/savo-pixel-art/face.webp' }, { untinted: true })

/**
 * Sava's own looks, the first his default: what the games show and the catalogue shows first (owner, 2026-12-10); the
 * catalogue adds his looks in the colours of `partisanLooks` after them.
 */
export const looks = [
  { id: 'smb-dzepovi', name: 'SMB s džepovima', dress: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-smb-pockets.webp' }) },
  // his pixel art blouse in the project's SMB, of scripts/uniform_colors.py (owner, 2026-12-03)
  { id: 'smb', name: 'SMB', dress: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-smb-back.webp' }) },
  { id: 'maslinasta', name: 'Maslinasta', dress: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-folds-back.webp' }) },
]

export const description = { firearm: 'mauserM24', model: meshModel, animDict, twoHandedWeapon: rifle,
  fitWeaponAnimations: savaRifleGrip, attackSound: gunSounds.rifle.shot }

// Local joint rotations for Sava's left hand around the wooden fore-end of his Mauser.
const fingers = {
  Thumb1: [.18182, .15533, .86667, .43782],
  Thumb2: [.01485, .00598, -.50386, .86364],
  Thumb3: [-.1122, -.0168, -.09781, .98872],
  Index1: [.50861, .00619, -.00249, .86097],
  Index2: [.67391, -.00022, -.05876, .73647],
  Index3: [-.00092, -.00251, .01062, .99994],
  Middle1: [.6632, -.0069, -.02064, .74813],
  Middle2: [.53063, .00542, -.06706, .84493],
  Middle3: [.09516, -.00376, -.00045, .99545],
  Ring1: [.65167, -.01077, -.02562, .75799],
  Ring2: [.52479, .00561, -.07401, .84799],
  Ring3: [.119, -.00125, -.00964, .99285],
  Pinky1: [.49882, -.00155, -.06192, .86449],
  Pinky2: [.64314, -.01535, -.07343, .76206],
  Pinky3: [.0534, .00436, -.04526, .99754],
}
const heldClips = new Set(['Rifle Idle', 'Rifle Walk', 'Rifle Run', 'Firing Rifle', 'Fire Rifle Crouch'])
const posed = new WeakMap()

/** Hold the fore-end through clips where Sava's left wrist is under it. Other characters use the shared originals. */
function savaRifleGrip(animations, weapon, model) {
  if (model.file !== meshModel.file || weapon?.file !== rifle.file) return animations
  return animations.map(clip => {
    if (!heldClips.has(clip.name)) return clip
    if (!posed.has(clip)) {
      const grip = new Map(Object.entries(fingers).map(([joint, rotation]) => {
        const name = `mixamorigLeftHand${joint}.quaternion`
        return [name, new QuaternionKeyframeTrack(name, [0], rotation)]
      }))
      const tracks = clip.tracks.filter(track => !grip.has(track.name))
      posed.set(clip, new AnimationClip(clip.name, clip.duration, [...tracks, ...grip.values()], clip.blendMode))
    }
    return posed.get(clip)
  })
}
