import { gameTitles } from '/games.js'
import Stage3D from '../Stage3D.js'
import { playerControls } from '../playerControls.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { guns } from '/core3d/actor/derived/ww2Guns.js'
import { gunnerEye } from '/core3d/actor/flak/FlakView.js'
import flakGunner, * as flakGunnerModule from '/core3d/actor/flak/FlakGunner.js'
import Body from '/core/gameplay/bodies/Body.js'
import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import CoverFighter, { machineGunNest } from '/core/gameplay/controllers/CoverFighter.js'
import CoverSoldierModel, * as coverSoldierModule from '/core3d/actor/soldiers/CoverSoldierModel.js'
import Sandbags, { models as sandbagsModels } from '/core3d/actor/buildings/Sandbags.js'
import makeBomber, * as bomberModule from '/core3d/actor/soldiers/Bomber.js'
import makeMiner, * as minerModule from '/core3d/actor/soldiers/Miner.js'
import { loadPixelArt } from '/core3d/assets/pixelArt.js'
import { chetnikField, germanMountain, waffenSSField } from '/core/actor/uniforms.js'

const flak = guns['flakvierling-38']
/** How fast the arrows turn the gun, in radians a second. */
const traverse = .8

/** Whether the Flakvierling's loader is at his post or has fallen, so the gunner changes the magazines alone. */
const loaderTuning = {
  id: 'punilac', name: 'Punilac',
  controls: [{ key: 'loader', name: 'Punilac', value: 'up',
    options: [{ value: 'up', name: 'Na mestu' }, { value: 'down', name: 'Pao' }] }],
  apply(stage, values) {
    const gun = stage.children.find(child => child.firearm)
    if (gun) gun.firearm.loaderDown = values.loader === 'down'
  },
}

/**
 * The Flakvierling 38 of Oštrelj seen from its gunner's seat, as the player sees it in the level: the arrows turn and
 * raise it, Space or a click fires it at the ground ahead, every fourth round a tracer, the bar under the sight shows
 * the heat of its barrels, they smoke as they grow hot and, too hot, the gun stops until they cool; its magazines
 * change in 3 s, in twice that once its loader has fallen.
 */
export const artillery = [{
  id: 'flakvierling-38-nisandzija', name: 'Flakvierling 38, nišandžija', game: gameTitles('ostrelj'),
  block: flakGunnerModule, stage: Stage3D, tuning: [loaderTuning],
  create: async stage => {
    await requestModels([flak.model])
    const eye = gunnerEye(loadedModel(flak.model).clone(true))
    const gunner = flakGunner({ x: eye.x, z: eye.z, yaw: 0, pitchRange: { min: -Math.PI / 18, max: Math.PI * .45 },
      groundAt: () => flakGunnerModule.feetFor(eye.y),
      // the rounds strike the stage's floor
      obstacleAt: (from, direction, reach) => direction.y < 0 ? Math.min(reach, from.y / -direction.y) : reach })
    gunner.y = gunner.supportHeight + gunner.size.height / 2
    // a little down, so the rounds strike the floor ahead
    gunner.look(0, -.04)
    const { firearm, gun, views } = flakGunnerModule.flakSeat(gunner, flak.model, stage.camera)
    stage.session.scope.add(() => stage.disposeScene(gun.overlay.scene))
    // the camera is the gunner's eyes, which the mouse does not orbit
    stage.controls.enabled = false
    stage.add(gunner, ...views)
    playerControls(stage, input => {
      const trigger = new TriggerKeys(gunner, input, firearm)
      return { update(dt) {
        const way = (more, less) => ((more ? 1 : 0) - (less ? 1 : 0)) * traverse * dt
        gunner.look(way(input.left, input.right), way(input.up, input.down))
        trigger.update(dt)
      } }
    }, inputLayouts.firstPerson)
    return gunner
  },
}]

/** Whether the rifleman behind cover is pinned by fire, so he stays down. */
const pinTuning = {
  id: 'prikovan', name: 'Prikovan',
  controls: [{ key: 'pinned', name: 'Prikovan', value: 'no',
    options: [{ value: 'no', name: 'Ne' }, { value: 'yes', name: 'Da' }] }],
  apply(stage, values) {
    const fighter = stage.controllers.find(controller => controller instanceof CoverFighter)
    if (!fighter) return
    if (values.pinned === 'yes') fighter.pin(Infinity)
    else fighter.pinned = 0
  },
}

/**
 * A soldier of Oštrelj's ambushes behind sandbags, of `look` of `coverSoldiers`, fighting from cover as in the level,
 * a rifleman or, with the `fight` of `machineGunNest`, a machine gunner in his nest: he waits crouched, rises now and
 * then, aims and fires at an unseen stand-in down the line, and ducks again; pinned by fire he stays down, a hit makes
 * him flinch, and his states' buttons make him rise, fire, duck or fall.
 */
const coverFighterStory = (look, { firearm, ...fight } = { rise: .5 }) => async stage => {
  const soldier = coverSoldierModule.coverSoldiers[look]
  const [, flashPicture] = await Promise.all([requestModels([...coverSoldierModule.modelsOf(soldier), ...sandbagsModels]),
    loadPixelArt(coverSoldierModule.flash.picture)])
  const body = new FrontSoldier({ y: .9, health: 1e9, firearm })
  body.goal = { x: 0, z: 0, cover: 1.1 }
  body.inCover = true
  const front = { x: 20, z: 0 }
  const bags = new Sandbags().mesh
  bags.rotation.y = Math.PI / 2
  bags.position.x = .8
  stage.addMesh(bags)
  stage.add(body, new CoverSoldierModel(body, { flashPicture, front, soldier }))
  stage.controllers.push(new CoverFighter(body, { targets: [new Body({ ...front, y: 1, health: 1e9 })], ...fight }))
  return body
}

/** The unseen wagon a bomber throws at: `aside` of him, passing at `speed` metres a second along `span` and round again. */
const passing = { aside: 14, speed: 6, span: 25 }

/**
 * A bomber of the cut at Oštrelj, of `kind` of `bombers`, crouched, who rises, holds his grenade up a second and
 * throws it ahead of an unseen wagon passing at 6 m/s, so it bursts as it lands where the wagon has come.
 */
const bomberStory = kind => async stage => {
  await requestModels(bomberModule.modelsOf(bomberModule.bombers[kind]))
  const wagon = new Body({ x: -passing.aside, y: 1, z: passing.span, health: 1e9 })
  stage.controllers.push({ update(dt) {
    wagon.z -= passing.speed * dt
    if (wagon.z < -passing.span) wagon.z = passing.span
  } })
  const { body, controller, parts } = makeBomber(kind, { targets: [wagon], yaw: Math.PI })
  stage.controllers.push(controller)
  stage.add(body, ...parts)
  return body
}

/** The miner before the bridge at Oštrelj, kneeling by the rail with his charge before him; shot, he falls. */
const minerStory = async stage => {
  const soldier = coverSoldierModule.coverSoldiers.german
  const [, flashPicture] = await Promise.all([requestModels(minerModule.modelsOf(soldier)),
    loadPixelArt(coverSoldierModule.flash.picture)])
  const { body, view } = makeMiner({ x: 0, z: 0, front: { x: -6, z: 0 }, soldier, flashPicture })
  stage.add(body, view)
  return body
}

const game = gameTitles('ostrelj')
export const soldiers = [
  { id: 'nemacki-puskar-iz-zaklona', name: 'Nemački puškar iz zaklona', uniform: germanMountain, create: coverFighterStory('german') },
  { id: 'cetnicki-puskar-iz-zaklona', name: 'Četnički puškar iz zaklona', uniform: chetnikField, create: coverFighterStory('chetnik') },
  { id: 'nemacko-mitraljesko-gnezdo', name: 'Nemačko mitraljesko gnezdo', uniform: waffenSSField,
    create: coverFighterStory('germanNest', machineGunNest) },
  { id: 'cetnicko-mitraljesko-gnezdo', name: 'Četničko mitraljesko gnezdo', uniform: chetnikField,
    create: coverFighterStory('chetnikNest', machineGunNest) },
  { id: 'nemacki-bombas', name: 'Nemački bombaš', uniform: germanMountain, block: bomberModule, create: bomberStory('german') },
  { id: 'miner', name: 'Miner kraj pruge', uniform: germanMountain, block: minerModule, create: minerStory },
  { id: 'cetnicki-bombas', name: 'Četnički bombaš', uniform: chetnikField, block: bomberModule, create: bomberStory('chetnik') },
].map(story => ({ game, block: coverSoldierModule, stage: Stage3D, ...![bomberModule, minerModule].includes(story.block) && { tuning: [pinTuning] },
  ...story }))
