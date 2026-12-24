import Scene3D from '/core/Scene3D.js'
import { sample } from '/core3d/helpers.js'
import { hemLight } from '/core3d/light.js'
import { Box3, Color, DirectionalLight, HemisphereLight, PerspectiveCamera } from 'three'
import OverlayView from '/core3d/OverlayView.js'
import campLayout from './campLayout.js'
import CampEnvironment, { models as campModels } from './CampEnvironment.js'
import { createCampGround, createSnowGrain } from './campTerrain.js'
import limitVisibility from '/core3d/visibility.js'
import { description as germanMachineGunner } from '/core3d/actor/derived/ww2/GermanMachineGunner.js'
import { description as ssSoldier } from '/core3d/actor/derived/ww2/SSSoldier.js'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { description as germanSoldier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import { dressedAs, facesOf } from '/core3d/actor/looks/lookBook.js'
import withClips, { guardClips, infantryClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import FirstAid, { models as firstAidModels } from '/core3d/objects/FirstAid.js'
import { fpsControls } from '/ui/Controls.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'
import { Snow, Fire } from '/core3d/Particles.js'
import { createCrate, createRustyBarrel, createMetalBarrel, createPlayerBox } from '/core3d/geometry/index.js'
import { requestModels } from '/core3d/assets/models.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { icons } from '/core/io/icons.js'
import { isTouchScreen } from '/config.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import CampWeapons, { takeWeapon } from './CampWeapons.js'
import PrisonerAvatar, { prisonerModel } from '/core3d/actor/characters/PrisonerAvatar.js'
import PursuitAI, { raiseAlarm } from '/core/gameplay/controllers/PursuitAI.js'
import Companion from '/core/gameplay/controllers/Companion.js'
import Character, { manSize } from '/core/gameplay/bodies/characters/Character.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import { keys } from '/core/io/keys.js'
import PrisonerModel, { PrisonerFootsteps, models as escapeModels, prisonerLooks } from '/core3d/actor/derived/ww2/Prisoner.js'
import CampNavigation from './CampNavigation.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'

/** The dresses of `character`'s default look in each of its faces of the look book, for a level to give in turn. */
const facedDresses = character => facesOf(character).map(({ dress }) => dress)

const text = texts['crveni-krst']

/**
 * The guards, who only patrol, chase and fire, with rifles and machine guns alone: no flamethrower, whose burst of fire
 * looks like a blast, and no officer, whose pistol alone needs clips of its own (owner). They are the full German
 * models, not the low-poly body, as the player meets them up close (owner, 2026-12-19).
 */
const [gunner, ssRifleman, rifleman] = [dressedAs(germanMachineGunner, 'ssGunner'), dressedAs(ssSoldier, 'ssRifleman'),
  dressedAs(germanSoldier, 'germanRifleman')]
  .map(description => withClips(infantryClips(description), guardClips))
export const soldiers = [gunner, ssRifleman, rifleman]
/** The guards' faces in turn, of each model of `soldiers`. */
export const guardFaces = () => facesInTurn(new Map([[ssRifleman, facedDresses('ssRifleman')], [gunner, facedDresses('ssGunner')],
  [rifleman, facedDresses('germanRifleman')]]))
const halt = 'halt.mp3'
/** Everyone in the camp walks on snow. */
const footing = 'snow'
/**
 * A thick snowy mist over the camp at night (owner, 2026-11-30): it thickens from `clear` metres and hides all at
 * `metres`, and no one sees farther.
 */
const mist = { metres: 50, clear: 8, color: 0x6f7988 }
const shout = { group: 'speech', nearDistance: 4, fadeStart: 20, maxDistance: 32, farCutoff: 2500, maxVoices: 2 }

export default class FpsBaseScene extends Scene3D {
  constructor() {
    super({
      usePointerLock: true,
      controlKeys: { ...fpsControls, [keys.crouch.label]: uiTexts.controls.sneak, [takeWeapon.label]: uiTexts.controls.takeWeapon },
      goal: text.goal,
      reportText: text.report,
      controlModeChoice: fpsControlChoice(),
    })
  }

  takeReplayAssets() {
    return { assets: this.snowGrain }
  }

  async init(grain) {
    this.sceneAudio.output.preload(halt)
    await requestModels([...modelsOf(soldiers), ...firstAidModels, ...campModels, ...escapeModels, prisonerModel])
    if (!this.session.active) return
    const throughMist = limitVisibility({ scene: this.scene, camera: this.camera, ...mist })
    this.scene.background = new Color(mist.color)
    this.light = hemLight({ intensity: 1.25, skyColor: 0x9cabcf, groundColor: 0x36332e, scene: this.scene })
    const moon = new DirectionalLight(0xb8caf0, 1.1)
    moon.position.set(-25, 45, 20)
    this.scene.add(moon)
    this.layout = campLayout()
    this.maze = this.layout.maze
    this.snowGrain = grain ?? createSnowGrain()
    this.addMesh(createCampGround(this.layout, this.snowGrain))
    this.camp = new CampEnvironment(this.layout)
    this.add(this.camp)
    const coords = [...this.layout.spawnPoints]
    const enemyWorld = this.camp.queries()
    const { impactAt, ...playerWorld } = this.camp.queries()
    this.player = new Character({ crouch: true, ...this.maze.tilePosition(1, 1), size: { ...manSize },
      reach: 1.65, actions: { attack: .9 }, jumping: 'fly', strikeHeight: .89, ...playerWorld })
    this.player.face({ x: 0, z: 0 })
    // on a touch screen two more buttons stand for the keys to sneak and to take a weapon
    const input = new Input({ ...inputLayouts.firstPerson, ...isTouchScreen && {
      buttonDict: { ...fpsTouchButtons, crouch: icons.sneak, attack2: icons.take } },
    ...this.controlMode && { mode: this.controlMode } })
    this.controlInput = input
    this.touchLook = new TouchLook(this.player, { onTap: () => input.queueTapAttack() })
    if (this.controlMode) this.setControlMode(this.controlMode)
    const mouseLook = new MouseLook(this.player)
    this.controllers.push(new CharacterKeys(this.player, input), mouseLook, this.touchLook)
    const playerModel = new PrisonerFootsteps(this.player, { mesh: createPlayerBox({ visible: false }), impactAt, ground: footing })
    this.audioPlayer = () => playerModel
    this.handView = new OverlayView(new PerspectiveCamera(88, this.camera.aspect, .10, 20))
    const viewLight = new DirectionalLight(0xdce4ef, 1.15)
    viewLight.position.set(-.4, .9, .65)
    this.handView.scene.add(new HemisphereLight(0xc2cddb, 0x726054, 1.35), viewLight)
    const avatar = new PrisonerAvatar(this.player, this.handView.scene, this.handView.camera)
    this.prisonerAvatar = avatar
    const weapons = new CampWeapons({ player: this.player, playerView: playerModel, avatar, queries: enemyWorld,
      canTake: () => this.session.state === 'running', touch: input.screen, guardSounds: soldiers.map(soldier => soldier.attackSound) })
    weapons.equip(rifleman.twoHandedWeapon, rifleman.attackSound, rifleman.firearm)
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera,
      weaponSrc: () => avatar.current.pose === 'longGun' ? '/assets/images/ui/savo.webp' : null, behind: 0 }),
    avatar, weapons)

    const navigation = new CampNavigation(playerWorld.isBlocked, [.75, 1, ...prisonerLooks.map(look => look.height / 2)])
    const guards = []
    const onFirstSpot = guard => {
      this.sceneAudio.emit(halt, { profile: shout, spatial: { position: guard.eye } })
      raiseAlarm(guards, guards.find(controller => controller.body === guard))
    }
    const sees = (guard, prisoner) => throughMist(guard.eye, prisoner.eye) && enemyWorld.sees(guard.eye, prisoner.eye)
    const litAt = point => this.camp.litAt(point, enemyWorld.sees)
    this.prisoners = [this.player]
    const faced = guardFaces()
    this.enemies = Array.from({ length: 10 }, () => {
      const index = coords.findIndex(point => Math.hypot(point.x - this.player.x, point.z - this.player.z) > 12)
      const { x, z } = coords.splice(index, 1)[0]
      const soldier = faced(sample(soldiers))
      const { body, model } = makeCharacter(soldier, { x, z, targets: [this.player], ground: footing,
        ...enemyWorld })
      weapons.register(body, model, soldier)
      const guard = new PursuitAI(body, { target: this.player, candidates: this.prisoners,
        way: 'wander', sees, litAt, onFirstSpot, navigation })
      guards.push(guard)
      this.controllers.push(guard)
      this.add(body, model)
      return body
    })
    this.player.targets = this.enemies

    this.firstAids = Array.from({ length: 2 }, () => {
      const firstAid = new FirstAid({ pos: coords.pop() })
      this.addMesh(firstAid.mesh)
      return firstAid
    })

    const createObject = [createCrate, createRustyBarrel, createMetalBarrel]
    for (let i = 0; i < 10; i++) {
      const pos = coords.pop()
      const mesh = sample(createObject)({ pos })
      this.addMesh(mesh)
      mesh.updateMatrixWorld(true)
      this.camp.walkSolids.push(mesh)
      this.camp.opaqueSolids.push(mesh)

    }

    const coverPoints = this.camp.opaqueSolids.flatMap(mesh => {
      const { min, max } = new Box3().setFromObject(mesh)
      return [
        { x: min.x - .8, z: (min.z + max.z) / 2 }, { x: max.x + .8, z: (min.z + max.z) / 2 },
        { x: (min.x + max.x) / 2, z: min.z - .8 }, { x: (min.x + max.x) / 2, z: max.z + .8 },
      ].filter(point => Math.abs(point.x) < 38 && Math.abs(point.z) < 38)
    })
    this.escapees = Array.from({ length: 3 }, (_, index) => {
      const look = prisonerLooks[index]
      const body = new Character({ crouch: true, x: this.layout.start.x - .6 + index * .6,
        z: this.layout.start.z + 1, speed: 1.5 + index * .12, reach: 1.65,
        size: { height: look.height, length: .4, width: .4 }, actions: { attack: 1.74 },
        targets: this.enemies, solid: false, ...playerWorld })
      body.crouched = true
      body.name = look.name
      const model = new PrisonerModel(body, { index, textures: this.companionTextures ??= new Map(), impactAt,
        ground: footing })
      this.prisoners.push(body)
      const controller = new Companion(body, { leader: this.player, enemies: this.enemies,
        navigation, coverPoints, sees: enemyWorld.sees, index, companions: this.prisoners,
        postureDurations: model.postureDurations,
        postureShift: (name, time) => model.shownPostureShift(name, time) })
      this.controllers.push(controller)
      this.add(body, model)
      return { body, model, controller }
    })

    this.snow = new Snow()
    this.addMesh(this.snow.mesh)

    this.fire = new Fire({ pos: this.maze.exitPosition, size: 2, num: 18, opacity: .5,
      minRadius: .15, maxRadius: .5, min: -.8, max: .2, minVelocity: .3, maxVelocity: .8 })
    this.addMesh(this.fire.mesh)
  }

  end() {
    super.end()
    this.enemies = []
  }

  render() {
    super.render()
    if (!this.handView || this.prisonerAvatar.current.pose === 'longGun') return
    this.handView.fit(this.camera.aspect)
    this.handView.render(this.renderer)
  }

  disposeScene() {
    super.disposeScene()
    if (this.handView) super.disposeScene(this.handView.scene)
  }

  update(dt, t) {
    super.update(dt, t)
    this.breakLamps()
    this.snow.update(dt, t)
    this.fire.update(dt, t)
    this.healPlayer()
    const killed = this.enemies.filter(enemy => enemy.dead)
    const { x, z } = this.maze.exitPosition
    const won = Math.hypot(this.player.x - x, this.player.z - z) < 5

    if (won)
      this.victory(text.victory(killed.length, this.enemies.length))

    if (this.player.dead)
      this.lose(text.defeat)

  }

  /** Each shot of the player that hits no one may break a searchlight it passes through. */
  breakLamps() {
    const { player } = this
    if (player.shotsFired === this.shotsSeen) return
    this.shotsSeen = player.shotsFired
    if (player.strike && !player.strike.target) this.camp.shootOut(player.strike)
  }

  /** A first aid kit the hurt player stands by gives him a point of health a frame until it is used up. */
  healPlayer() {
    const { health } = this.player
    for (const firstAid of this.firstAids) {
      const { x, z } = firstAid.position
      if (Math.hypot(this.player.x - x, this.player.z - z) >= 1 || health.current === health.maximum || !firstAid.energy) continue
      firstAid.energy--
      health.heal(1)
      if (!firstAid.energy) this.removeMesh(firstAid.mesh)
    }
  }

  sceneUI() {
    const killed = this.enemies.filter(enemy => enemy.dead)
    const left = this.enemies.length - killed.length
    return this.ui.scoreUI('Score', killed.length, 'Enemy left', left)
  }
}
