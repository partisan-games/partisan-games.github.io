import * as THREE from 'three'
import { rayBoxEntry } from '/core/collision/ray.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { loadedModel } from '/core3d/assets/models.js'
import { createPlayerBox } from '/core3d/geometry/index.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import { gunnerEye } from '/core3d/actor/flak/FlakView.js'
import flakGunner, { feetFor, flakSeat } from '/core3d/actor/flak/FlakGunner.js'
import { texts } from '/scenes/texts.js'
import { ostrelj } from './settings.js'

const messages = texts.ostrelj
const flak = 'flakvierling-38'
export const flakModel = guns[flak].model

/**
 * The Flakvierling on the last flat wagon of `scene`'s train, `along` it from its front, its barrels to the rear while
 * the train stands, and the `player` at its sight: its mount turns as he looks, carrying his seat round with it. He is
 * not seen; he sees through the gun's sight.
 */
export default class FlakPost {
  constructor(scene) {
    this.scene = scene
    const car = scene.cars[ostrelj.train.lastIndexOf('narrow-flatcar')]
    const box = new THREE.Box3().setFromObject(car)
    this.gun = loadedModel(flakModel).clone(true)
    this.gunEye = gunnerEye(this.gun)
    this.gun.position.set(0, scene.floorHeight(), box.min.z + (box.max.z - box.min.z) * ostrelj.gun.along)
    this.gun.traverse(part => {
      if (part.isMesh) part.castShadow = true
    })
    scene.train.mesh.add(this.gun)
    const yaw = -Math.PI / 2
    this.eye = this.eyeAt(yaw)
    this.player = flakGunner({ yaw, health: ostrelj.gunnerHealth, pitchRange: ostrelj.gun.pitch, targets: scene.targets,
      obstacleAt: (from, direction, reach) => scene.obstacleAt(from, direction, reach),
      groundAt: () => feetFor(this.eye.y) })
    this.follow()
  }

  /** Where the gunner's eyes are in the world, as the gun is turned to the player's look, `yaw`. */
  eyeAt(yaw = this.player.yaw) {
    const { gun, gunEye } = this
    const turn = yaw + Math.PI / 2
    const cos = Math.cos(turn), sin = Math.sin(turn)
    return new THREE.Vector3(gun.position.x + gunEye.x * cos + gunEye.z * sin, gun.position.y + gunEye.y,
      gun.position.z - gunEye.x * sin + gunEye.z * cos).applyMatrix4(this.scene.aboard)
  }

  /** The player, and the gun turned his way, where the moving train has carried them. */
  follow() {
    const { player } = this
    this.eye = this.eyeAt()
    const { x, z } = this.eye
    Object.assign(player, { x, z })
    player.y = player.supportHeight + player.size.height / 2
    this.gun.rotation.y = player.yaw + Math.PI / 2
  }

  /**
   * Once the train is on its way the late fighter is at the gun, turned its way at the start of the fight: the gun of
   * the world is hidden, and he sees his own over the world, through its sight.
   */
  take() {
    const { scene, player } = this
    player.yaw = ostrelj.gun.yaw
    this.follow()
    const { firearm, gun, views } = flakSeat(player, flakModel, scene.camera)
    this.firearm = firearm
    this.view = gun
    const playerModel = new CharacterModel(player, { mesh: createPlayerBox({ visible: false }),
      attackSound: gunSounds.aircraftGun.shot, attackProfile: 'cannon' })
    scene.audioPlayer = () => playerModel
    scene.add(player, playerModel, ...views)
    this.gun.visible = false
    this.shotsSeen = player.shotsFired
  }

  /**
   * The gun heats and its loader may fall: the player is told once when its barrels grow too hot, and when he must
   * change its magazines alone, which takes him twice as long.
   */
  watch() {
    const { firearm, scene } = this
    if (firearm.overheated && !this.warnedHot) scene.ui.showMessage(messages.overheated)
    this.warnedHot = firearm.overheated
    const loader = scene.boarders.find(boarder => boarder.loader)
    if (loader?.body.dead && !firearm.loaderDown) {
      firearm.loaderDown = true
      scene.ui.showMessage(messages.loaderDown)
    }
  }

  /**
   * Each round of the gun splinters the wooden covers it passes through and, short of its reach and of a man, throws
   * up what stopped it: the ground, a cover or a house, or a car of the train's own; and it pins down the fighters it
   * strikes near.
   */
  showStrikes() {
    const { player, scene } = this
    if (player.shotsFired === this.shotsSeen || !player.strike) return
    this.shotsSeen = player.shotsFired
    const { from, to, target } = player.strike
    for (const { fighter, body } of scene.enemies)
      if (fighter && body.alive && Math.hypot(body.x - to.x, body.z - to.z) <= ostrelj.pin) fighter.pin()
    const way = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }
    const length = Math.hypot(way.x, way.y, way.z)
    const direction = { x: way.x / length, y: way.y / length, z: way.z / length }
    const along = d => ({ x: from.x + direction.x * d, y: from.y + direction.y * d, z: from.z + direction.z * d })
    for (const block of scene.woodBlocks) {
      const entry = rayBoxEntry(from, direction, block)
      if (entry !== null && entry < length) scene.impacts.burst(along(entry), 'wood')
    }
    if (target || length >= player.reach - .01) return
    const struck = scene.shotBlocks.find(block => Math.abs((rayBoxEntry(from, direction, block) ?? Infinity) - length) < .01)
    const ground = to.y - scene.heightAt(to.x, to.z) < .3
    scene.impacts.burst(to, struck?.surface ?? (ground ? 'ground' : 'wood'))
  }
}
