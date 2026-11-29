import Scene3D from '/core/Scene3D.js'
import { skyGradients } from '/core/constants.js'
import PhysicsWorld from '/core3d/physics/PhysicsWorld.js'
import { hemLight } from '/core3d/light.js'
import TrackMarks from '/core3d/physics/TrackMarks.js'
import Tank, { models as tankModels } from '/core3d/physics/Tank.js'
import TankGun from '/core3d/physics/TankGun.js'
import TankGunModel from '/core3d/physics/TankGunModel.js'
import EnemyGun from '/core3d/actor/artillery/EnemyGun.js'
import EnemyGunModel from '/core3d/actor/artillery/EnemyGunModel.js'
import Health from '/core/gameplay/Health.js'
import { healthBar } from '/ui/components.js'
import { baseControls } from '/ui/Controls.js'
import { BigSmoke, Fire } from '/core3d/Particles.js'
import { buildKraljevo, kraljevo, lines, defence, shotCover, models as kraljevoModels } from './kraljevo.js'
import { buildValley, buildValleyFloor, groundHeight, models as valleyModels } from './valley.js'
import { description as germanMachineGunner, models as germanMachineGunnerModels } from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import { description as ssSoldier, models as ssSoldierModels } from '/core3d/actor/derived/ww2/SSSoldier.js'
import { description as naziOfficer, models as naziOfficerModels } from '/core3d/actor/derived/ww2/NaziOfficer.js'
import { description as germanSoldier, grenadier as germanGrenadier, grenadierModel, models as germanSoldierModels }
  from '/core3d/actor/derived/ww2/GermanSoldier.js'
import GrenadeHand from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Grenadier from '/core/gameplay/controllers/Grenadier.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import meshTarget from '/core3d/actor/characters/meshTarget.js'
import Assault, { Squad } from '/core/gameplay/controllers/Assault.js'
import { description as partisan, models as partisanModels } from '/core3d/actor/derived/ww2/Partisan.js'
import { description as partisanLowpoly, models as partisanLowpolyModels } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { description as resistanceFighter, models as resistanceFighterModels } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as chetnik, models as chetnikModels } from '/core3d/actor/derived/ww2/Chetnik.js'
import { description as chetnikSubara, models as chetnikSubaraModels } from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import { computerDamage } from '/core/gameplay/damage.js'
import { texts } from '/scenes/texts.js'

const text = texts['3d-tank']

/** The insurgents behind their parapet as the attack begins, either side of the tank. */
const formation = [
  { description: partisan, x: 3, z: -40 },
  { description: partisanLowpoly, x: -3, z: -40 },
  { description: resistanceFighter, x: 5.5, z: -40 },
  { description: chetnik, x: -5.5, z: -40 },
  { description: chetnikSubara, x: 2.5, z: -41 },
  { description: partisan, x: -2.5, z: -41 },
  { description: partisanLowpoly, x: 8, z: -40 },
  { description: resistanceFighter, x: 10.5, z: -40 },
  { description: chetnik, x: -8, z: -40 },
  { description: chetnikSubara, x: -10.5, z: -40 },
]

const defenders = { machineGun: germanMachineGunner, rifle: germanSoldier, grenadier: germanGrenadier, officer: naziOfficer,
  ss: ssSoldier }

export default class Tank3DScene extends Scene3D {
  constructor() {
    super({
      toon: 'soft',
      controlKeys: { ...baseControls, Space: 'hold to charge, release to fire' },
      reportText: text.report,
      intro: text.intro,
      canvasBackground: skyGradients.deepBlue,
    })
  }

  async init() {
    await requestModels([...tankModels, ...germanMachineGunnerModels, ...ssSoldierModels, ...naziOfficerModels, ...germanSoldierModels,
      ...partisanModels, ...partisanLowpolyModels, ...resistanceFighterModels, ...chetnikModels, ...chetnikSubaraModels,
      ...kraljevoModels, ...valleyModels, grenadierModel, grenadeModels.stick])
    hemLight({ intensity: Math.PI * 1.25, scene: this.scene })

    this.physics = new PhysicsWorld({ scene: this.scene })
    this.session.scope.add(() => this.physics.dispose())

    this.trackGround = buildValleyFloor(this.physics).trackGround
    this.trackMarks = new TrackMarks({ scene: this.scene })
    this.session.scope.add(() => this.trackMarks.end())

    const { gunVisuals, cover, spots, wrecks } = await buildKraljevo(this.physics)
    this.session.scope.add(() => wrecks.forEach(wreck => wreck.end()))
    // a shot stops at the first bag, wall or house in its way
    const obstacleAt = shotCover(cover)
    buildValley(this.physics)

    // a tank has no jump, so it fires on Space and brakes by driving back
    this.player = new Tank({ world: this.physics, camera: this.camera, pos: { x: 0, y: 1, z: -40 }, attackKey: 'Space' })
    this.add(this.player)

    // a house in the street burns at its door
    this.smoke = new BigSmoke()
    this.smoke.mesh.position.set(-12, 6, 150)
    this.addMesh(this.smoke.mesh)

    this.fire = new Fire()
    this.fire.mesh.position.set(-8.5, 1, 150)
    this.addMesh(this.fire.mesh)

    // The soldiers' bullets do not harm the tank; the insurgents can fall.
    const tank = meshTarget(this.player.mesh, { facesPositiveZ: true })
    // the shells of the German guns do
    this.armor = new Health({ maximum: kraljevo.armor.health })
    const armored = Object.assign(meshTarget(this.player.mesh, {
      facesPositiveZ: true, takeHit: damage => this.armor.damage(damage), alive: () => this.armor.alive,
    }), { mesh: this.player.mesh })
    this.guns = kraljevo.guns.map((at, i) => {
      const gun = new EnemyGun({ ...at, target: armored, world: this.physics, clock: this.session.clock, mesh: gunVisuals[i].body })
      gun.crushedBy(this.player.body)
      this.add(gun, new EnemyGunModel(gun, gunVisuals[i]))
      return gun
    })
    this.enemies = []
    const lineBodies = lines.map(() => [])
    const squad = new Squad({ lines: lineBodies, spots })
    // they fight on their own, line after line, and go no faster than the ground they clear lets them
    const attackers = formation.map(({ description, x, z }) => {
      // they run 6 m/s, as fast as a man can
      const { body, model } = makeCharacter(description,
        { x, z, speed: 3, targets: this.enemies, damage: computerDamage, groundAt: groundHeight, obstacleAt })
      this.add(body, model)
      return new Assault(body, { squad, enemies: this.enemies })
    })
    this.controllers.push(...attackers)
    this.comrades = attackers.map(({ body }) => body)
    const germanTargets = [tank, ...this.comrades]
    // each holds his post behind his cover, facing down the road (-z), and fights as the insurgents do, from where he
    // stands: a squad with no line to take
    const holding = new Squad({ lines: [], spots: [] })
    lines.forEach((line, i) => {
      for (const { arm, kind = arm, ...post } of line) {
        const { body, model } = makeCharacter(defenders[kind],
          { ...post, ...defence[arm], yaw: Math.PI / 2, targets: germanTargets, groundAt: groundHeight, obstacleAt })
        this.controllers.push(new Assault(body, { squad: holding, enemies: germanTargets }))
        if (kind === 'grenadier') this.arm(body, model, armored, obstacleAt)
        this.add(body, model)
        this.enemies.push(body)
        lineBodies[i].push(body)
      }
    })
    // the insurgents wait for the attack already behind their parapet
    for (const attacker of attackers) attacker.takePosition()
    // its shells are laid on the ground, not on the trees and wrecks of the fields
    const gun = new TankGun({ tank: this.player, world: this.physics, targets: [...this.enemies, ...this.guns], clock: this.session.clock,
      groundAt: groundHeight })
    this.add(gun, new TankGunModel(gun))
  }

  /**
   * Gives the German shown by `model` stick grenades, which he throws at the `tank` close by; a wall or house in the
   * way of one sends it back.
   */
  arm(body, model, tank, obstacleAt) {
    const hand = new GrenadeHand(body, {
      onBurst: point => this.burst(point, tank),
      isBlocked: (from, direction, distance) => obstacleAt(from, direction, distance) < distance,
    })
    this.controllers.push(new Grenadier(hand, [tank]))
    this.add(hand, hand.grenade, new GrenadeModel(hand.grenade), new GrenadeInHand(hand, model.mesh, grenadeModels.stick))
  }

  /** A grenade's burst at `point` takes armour from the tank close by and kills the men by it. */
  burst(point, tank) {
    const { grenade } = kraljevo
    const away = body => Math.hypot(body.x - point.x, body.z - point.z)
    if (away(tank) <= grenade.tank) tank.takeHit(grenade.damage)
    for (const man of [...this.enemies, ...this.comrades]) if (man.alive && away(man) <= grenade.men) man.takeHit(1e6)
  }

  update(dt, t) {
    super.update(dt)

    if ((this.player.input.left || this.player.input.right) && this.player.speed >= 20)
      this.trackMarks.leave({ mesh: this.player.mesh, wheelMeshes: this.player.wheelMeshes,
        ground: this.trackGround(this.player.mesh.position) })
    this.trackMarks.update(dt)

    this.physics.update(dt)
    this.smoke?.update(dt, t)
    this.fire?.update(dt, t)

    // a soldier the tank drives over dies
    const { x, z } = this.player.mesh.position
    this.enemies.forEach(enemy => {
      if (Math.hypot(enemy.x - x, enemy.z - z) < 1.5) enemy.takeHit(100)
    })

    // the town centre is the square; without the men who go with it, the tank cannot take the town
    if (Math.hypot(x, z - kraljevo.square.z) < kraljevo.square.radius) this.victory(text.victory)
    if (this.comrades.every(comrade => comrade.dead)) this.defeat(text.comradesFallen)
    if (!this.armor.alive) this.defeat(text.tankDestroyed)
  }

  sceneUI() {
    return this.ui.scoreUI('Comrades', this.comrades.filter(comrade => !comrade.dead).length) +
      healthBar(this.armor.current / this.armor.maximum, 'top-right')
  }
}
