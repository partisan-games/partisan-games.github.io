import { billboard } from '/core3d/assets/pixelArt.js'
import { Group } from 'three'
import atlasFrame, { sampleArtClip } from '/core/actor/atlasFrame.js'
import { parachutist } from '/core/gameplay/bodies/characters/Parachutist.js'
import { germanJumpHarness } from '/core/actor/uniforms.js'

export const parachuteCollapseArt = {
  picture: 'game-ready/efekti/padobran-sleganje.webp',
  width: 416, height: 256, gutter: 4, anchor: { x: 208, y: 232 }, pxPerMeter: 100,
  clips: { collapse: { ms: [.15, .225, .275, .35].map(part => part * parachutist.collapseSeconds * 1000) } },
  hemHeight: 4.11, hold: .8, fade: .6,
}

export const parachutistLandingArt = {
  uniform: germanJumpHarness, firearm: 'mp40',
  view: 'front', picture: 'game-ready/vojnici/drvar-padobranac-doskok.webp',
  width: 224, height: 208, gutter: 4, anchor: { x: 112, y: 196 }, pxPerMeter: 100,
  clips: {
    land: { row: 0, frameColumns: [0, 1, 6, 7], ms: [70, 90, 100, 140] },
    dead: { row: 1, ms: [120, 200, 220, 360] },
  },
}

function showPose(sprite, art, name, time) {
  const { width, height, gutter, clips } = art
  const { frame, row } = sampleArtClip(clips[name], time)
  const [x, y] = atlasFrame(width, height, frame, row, gutter)
  const { map } = sprite.material
  map.repeat.set(width / map.image.width, height / map.image.height)
  map.offset.set(x / map.image.width, 1 - (y + height) / map.image.height)
}

/**
 * The paratrooper's helmet-to-boots span is 180 px for his 1.8 m. The bottom edge is the foot anchor.
 */
export const parachutistArt = {
  uniform: germanJumpHarness, firearm: 'mp40',
  view: 'front',
  picture: 'game-ready/vojnici/drvar-padobranac.webp',
  pxPerMeter: 100,
}

/**
 * A paratrooper under his canopy, drawn from `texture`, facing the camera.
 * The same man lands and holds a front-facing bowed-helmet crouch while his canvas settles separately.
 */
export default class ParachutistSprite {
  constructor(body, { texture, pxPerMeter = parachutistArt.pxPerMeter, collapseTexture = null, landingTexture = null }) {
    this.body = body
    this.canopy = billboard(texture, { pxPerMeter })
    if (collapseTexture) {
      const { width, height, anchor, pxPerMeter: scale } = parachuteCollapseArt
      this.cloth = billboard(collapseTexture, { pxPerMeter: scale })
      this.cloth.center.set(anchor.x / width, 1 - anchor.y / height)
      this.cloth.scale.set(width / scale, height / scale, 1)
      Object.assign(this.cloth.material, { transparent: true, depthWrite: false, alphaTest: .01 })
      this.cloth.renderOrder = -1
      // Drift along the camera's horizontal right, so it never projects below the boot baseline.
      this.cloth.onBeforeRender = (renderer, scene, camera) => {
        const right = camera.matrixWorld.elements
        const length = Math.hypot(right[0], right[2]) || 1
        const drift = 1.2 * Math.min(1, this.collapseAge / parachutist.collapseSeconds)
        this.cloth.position.x = this.body.x + drift * right[0] / length
        this.cloth.position.z = this.body.z + drift * right[2] / length
        this.cloth.updateMatrixWorld()
      }
    }
    if (landingTexture) {
      const { width, height, anchor, pxPerMeter: scale } = parachutistLandingArt
      this.landedMan = billboard(landingTexture, { pxPerMeter: scale })
      this.landedMan.center.set(anchor.x / width, 1 - anchor.y / height)
      this.landedMan.scale.set(width / scale, height / scale, 1)
    }
    this.mesh = this.cloth || this.landedMan ? new Group().add(this.canopy) : this.canopy
    if (this.landedMan) this.mesh.add(this.landedMan)
    if (this.cloth) this.mesh.add(this.cloth)
    this.collapseAge = 0
    this.touchedGround = false
    this.deathAge = null
    this.soldierDetached = false
    this.update(0)
  }

  update(dt = 0) {
    const { body, canopy } = this
    const airborne = body.feet > body.groundAt(body.x, body.z)
    canopy.visible = airborne
    canopy.position.set(body.x, body.feet, body.z)
    if (!airborne) {
      if (this.touchedGround) this.collapseAge += dt
      this.touchedGround = true
      if (body.dead) this.deathAge = this.deathAge === null ? 0 : this.deathAge + dt
    }
    this.updateLanding(airborne)
    this.updateCollapse(airborne)
  }

  get landingFinished() {
    return this.touchedGround && this.collapseAge >= parachutist.collapseSeconds
  }

  /** The game takes over with its model only after the same sprite has completed its landing. */
  detachSoldier() {
    this.soldierDetached = true
    if (this.landedMan) this.landedMan.visible = false
  }

  updateLanding(airborne) {
    const { landedMan, body } = this
    if (!landedMan) return
    landedMan.visible = !airborne && !this.soldierDetached
    if (!landedMan.visible) return
    landedMan.position.set(body.x, body.groundAt(body.x, body.z), body.z)
    showPose(landedMan, parachutistLandingArt, body.dead ? 'dead' : 'land', body.dead ? this.deathAge : this.collapseAge)
  }

  get collapseFinished() {
    return this.touchedGround && this.collapseAge >= parachutist.collapseSeconds + parachuteCollapseArt.hold + parachuteCollapseArt.fade
  }

  updateCollapse(airborne) {
    if (!this.cloth) return
    const { body, cloth } = this
    cloth.visible = !airborne && !this.collapseFinished
    if (airborne) return
    const { hemHeight, hold, fade } = parachuteCollapseArt
    const progress = Math.min(1, this.collapseAge / parachutist.collapseSeconds)
    showPose(cloth, parachuteCollapseArt, 'collapse', this.collapseAge)
    cloth.position.set(body.x, body.groundAt(body.x, body.z) + hemHeight * (1 - progress * progress), body.z)
    cloth.material.opacity = Math.max(0, 1 - Math.max(0, this.collapseAge - parachutist.collapseSeconds - hold) / fade)
    cloth.visible = !this.collapseFinished
  }

  /** A retired scene view owns these cloned maps; the shared source textures stay loaded. */
  dispose() {
    for (const sprite of [this.canopy, this.cloth, this.landedMan]) {
      sprite?.material.map?.dispose()
      sprite?.material.dispose()
    }
  }
}
