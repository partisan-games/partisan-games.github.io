import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { yawOf } from './helpers.js'
import scales from '../scales.js'
import { germanMountain, savaUniform } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * Soldiers of the 3D catalogue drawn from the side as 2D pixel art, by scripts/sprites-from-3d: the same model, clothes,
 * badges, gear and gun, with the clips of the 3D games; in no game yet.
 */
const frame = {
  width: 288, height: 224, gutter: 4, anchor: { x: 80, y: 208 },
  bounds: [35, 28, 125, 208], standingPixels: 180, pixelsPerMetre: 100,
}

/** The side view of the soldier in `uniform` drawn into `folder`, firing his `firearm` with its flash at `muzzle`, in pixels. */
const drawn = (folder, uniform, firearm, muzzle) => ({
  ...frame, uniform, view: 'side', src: `game-ready/vojnici/${folder}/side.webp`, firearm, stride: 1, sound: gunSounds.rifle.shot,
  soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    walk: { row: 1, ms: [125, 125, 125, 125, 125, 125, 125, 125], loop: true },
    run: { row: 2, ms: [85, 85, 85, 85, 85, 85, 85, 85], loop: true },
    attack: { row: 3, ms: [90, 70, 120, 120], muzzle: { ...muzzle, flash: .3 } },
    hit: { row: 4, ms: [80, 100, 100, 120] },
    dead: { row: 5, ms: [120, 180, 220, 400] },
  },
})

/** A story of the soldier of `art`, whose shots leave from his muzzle, in metres ahead of and above his middle. */
const story = (id, name, art) => {
  const { x, y } = art.clips.attack.muzzle
  const ahead = (x - frame.anchor.x) / frame.pixelsPerMetre
  const { height } = sideSoldierModule.sideSoldiers.germanInfantry.size
  const above = (frame.anchor.y - y) / frame.pixelsPerMetre - height / 2
  return { id, name, art, pxPerMeter: scales.side, way: 1, block: sideSoldierModule,
    create(stage, way) {
      const infantry = sideSoldierModule.sideSoldiers.germanInfantry
      const kind = { ...infantry, kneel: undefined, weapon: { ...infantry.weapon, ahead: true,
        muzzle: { level: { ahead, above } }, shots: { straight: { x: 10, y: above } } } }
      const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: height / 2,
        yaw: yawOf(way), targets: [stage.dummy], clock: stage.session.clock })
      stage.add(body, new SideSoldierSprite(body, { art, projection: stage.projection, camera: stage }))
      return body
    } }
}

export const soldiers = [
  story('nemac-strelac-3d', 'Strelac (3D)', drawn('nemac-strelac-3d', germanMountain, 'kar98k', { x: 189, y: 67 })),
  story('sava-3d', 'Sava (3D)', drawn('sava-3d', savaUniform, 'kar98k', { x: 178, y: 69 })),
]
