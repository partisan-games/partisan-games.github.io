import Scene3D from '/core/Scene3D.js'
import PhysicsWorld from '/core3d/physics/PhysicsWorld.js'
import { ammoReady } from '/core3d/physics/index.js'
import { dirLight, hemLight } from '/core3d/light.js'
import { morning } from '/core3d/morning.js'
import { isHandheld, isTouchScreen } from '/config.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import { Frustum, Group, Matrix4, Object3D, Sphere } from 'three'
import limitVisibility from '/core3d/visibility.js'
import TrackMarks from '/core3d/physics/TrackMarks.js'
import Tank, { tanks } from '/core3d/physics/Tank.js'
import TankGun from '/core3d/physics/TankGun.js'
import TankGunModel from '/core3d/physics/TankGunModel.js'
import EnemyGun from '/core3d/actor/artillery/EnemyGun.js'
import EnemyGunModel from '/core3d/actor/artillery/EnemyGunModel.js'
import EnemyTank, { enemyTank } from '/core3d/actor/tank/EnemyTank.js'
import { description as hotchkiss } from '/core3d/actor/derived/Hotchkiss.js'
import customStartScreen, { tankChoices } from './startScreen.js'
import EnemyTankModel from '/core3d/actor/tank/EnemyTankModel.js'
import { descriptionOf, vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { wearMarkings } from '/core3d/markings.js'
import Health from '/core/gameplay/Health.js'
import { healthBar, powerBar } from '/ui/components.js'
import { currentStyleClasses } from '/ui/styles.js'
import { tankControls } from '/ui/Controls.js'
import { BigSmoke, Fire } from '/core3d/Particles.js'
import { gunModels, kraljevo, layKraljevo, lines, shotCover, townTaken, watchSandbagContacts } from './kraljevo.js'
import { buildValleyFloor, createValleyFloor, groundHeight, layValley } from './valley.js'
import { description as germanMachineGunnerFull } from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import { description as ssSoldierFull } from '/core3d/actor/derived/ww2/SSSoldier.js'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { dressedAs, facesOf } from '/core3d/actor/looks/lookBook.js'
import { description as naziOfficerFull } from '/core3d/actor/derived/ww2/NaziOfficer.js'
import { grenadier as germanGrenadier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import withClips, { fighterClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { learnClip, requestClip } from '/core3d/actor/characters/laterClips.js'
import GrenadeHand from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Grenadier from '/core/gameplay/controllers/Grenadier.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import { buildNear, buildRest } from '/core3d/assets/piecesOnDemand.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import meshTarget from '/core3d/actor/characters/meshTarget.js'
import Assault, { Squad } from '/core/gameplay/controllers/Assault.js'
import { description as partisanFull } from '/core3d/actor/derived/ww2/Partisan.js'
import { description as partisanLowpolyFull } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { description as resistanceFighterFull } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as chetnikFull } from '/core3d/actor/derived/ww2/Chetnik.js'
import { description as chetnikSubaraFull } from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import { danica, wornModels, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { durability } from '/core/gameplay/durability.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'
import { attackLabels } from '/core/io/keys.js'
import blast from '/core/gameplay/blast.js'
import runOver from '/core/gameplay/runOver.js'

/** The dresses of `character`'s default look in each of its faces of the look book, for a level to give in turn. */
const facedDresses = character => facesOf(character).map(({ dress }) => dress)

const text = texts.kraljevo

// each man only fights where he stands or moves up; the German riflemen share one model, whose grenadiers also throw,
// a clip that loads after it (`loadThrow`)
const [partisan, partisanLowpoly, resistanceFighter, chetnik, chetnikSubara, germanMachineGunner, ssSoldier, naziOfficer] =
  [dressedAs(partisanFull, 'koca'), dressedAs(partisanLowpolyFull, 'sava'), dressedAs(resistanceFighterFull, 'worker'),
    dressedAs(chetnikFull, 'chetnikRifleman'), dressedAs(chetnikSubaraFull, 'chetnikGunner'),
    dressedAs(germanMachineGunnerFull, 'ssGunner'), dressedAs(ssSoldierFull, 'ssRifleman'), dressedAs(naziOfficerFull, 'ssOfficer')]
    .map(description => withClips(description, fighterClips))
const germanRifleman = withClips(dressedAs(germanGrenadier, 'germanRifleman'), fighterClips)
// two of the six partisans are women (owner, 2026-12-02)
const women = [danica, zora]
const [danicaFighter, zoraFighter] = women.map(({ description }) => withClips(description, fighterClips))

/** The insurgents behind their parapet as the attack begins, either side of the tank. */
const formation = [
  { description: partisan, x: 3, z: -40 },
  { description: partisanLowpoly, x: -3, z: -40 },
  { description: resistanceFighter, x: 5.5, z: -40 },
  { description: chetnik, x: -5.5, z: -40 },
  { description: chetnikSubara, x: 2.5, z: -41 },
  { description: danicaFighter, x: -2.5, z: -41 },
  { description: partisanLowpoly, x: 8, z: -40 },
  { description: zoraFighter, x: 10.5, z: -40 },
  // the second Chetnik of each kind with another face, so the two do not look alike
  { description: dressedAs(chetnik, 'chetnikRifleman', 'original', { face: 'mladji' }), x: -8, z: -40 },
  { description: dressedAs(chetnikSubara, 'chetnikGunner', 'original', { face: 'ostrije' }), x: -10.5, z: -40 },
]

/** The tank beside the player's, the one not chosen, as a tank the game drives, its model facing -z. */
// each wears the markings of the army that held it in the rising, as the tank to drive does
const allies = { hotchkiss: { ...hotchkiss, army: tanks.hotchkiss.army }, renault: { ...descriptionOf('renault-r35'), army: tanks.renault.army } }

const defenders = { machineGun: germanMachineGunner, rifle: germanRifleman, grenadier: germanRifleman, officer: naziOfficer,
  ss: ssSoldier }
/** Every man of the battle, to load. */
const characters = [...Object.values(defenders), ...formation.map(({ description }) => description)]

export default class Tank3DScene extends Scene3D {
  fighterViews = []
  fighterFrustum = new Frustum()
  fighterProjection = new Matrix4()
  fighterBounds = new Sphere()

  constructor() {
    super({
      controlKeys: { ...tankControls, [attackLabels.Space]: uiTexts.controls.chargeAndFire },
      reportText: text.report,
      customStartScreen,
      canvasBackground: kraljevo.sky,
    })
  }

  takeReplayAssets() {
    return this.takeReplayMeshes(this.valleyFloor, [this.valleyFloor.ground])
  }

  async init(retained) {
    // the tank, every man and the German guns fight from the start; the way in loads piece by piece
    await Promise.all([requestModels([...Object.values(tanks).map(({ model }) => model), ...Object.values(allies).map(({ model }) => model), ...modelsOf(characters), ...wornModels(women), ...gunModels, vehicles[kraljevo.panzers.kind].model, grenadeModels.stick]), ammoReady])
    if (this.ui.ended) return
    hemLight({ ...morning.hemisphere, scene: this.scene })
    // the sun follows the tank, so its shadows fall round it; a phone draws none (owner, 2026-11-30)
    this.sun = dirLight({ scene: this.scene, target: new Object3D(), ...morning.sun, area: kraljevo.sun.shadows, mapSize: 2048 })
    this.sun.castShadow = !isTouchScreen
    this.sun.shadow.normalBias = .035
    this.sun.shadow.camera.far = 150
    this.sun.shadow.camera.updateProjectionMatrix()
    this.scene.add(this.sun.target)
    // a misty October day: no one sees, and so no one fires, farther than the fog lets him (owner, 2026-11-30)
    const sees = limitVisibility({ scene: this.scene, camera: this.camera, ...kraljevo.visibility })

    this.physics = new PhysicsWorld({ scene: this.scene })
    this.session.scope.add(() => this.physics.dispose())

    this.valleyFloor = retained ?? createValleyFloor()
    this.addMesh(this.valleyFloor.ground)
    this.trackGround = buildValleyFloor(this.physics, this.valleyFloor).trackGround
    this.trackMarks = new TrackMarks({ scene: this.scene })
    this.session.scope.add(() => this.trackMarks.end())

    const lineBodies = lines.map(() => [])
    // the insurgents take each cover as soon as it stands
    const squad = new Squad({ lines: lineBodies, spots: [] })
    const { gunVisuals, cover, wrecks, pieces, bags } = layKraljevo(this.physics, spot => squad.addSpot(spot))
    this.session.scope.add(() => wrecks.forEach(wreck => wreck.end()))
    // a shot stops at the first bag, barricade or house in its way
    const obstacleAt = shotCover(cover)
    pieces.push(...layValley(this.physics))
    // what the tank sees from its start loads before the Start, the rest after it (start())
    this.distantPieces = await buildNear(pieces, { from: kraljevo.start, within: kraljevo.nearby, scope: this.session.scope })
    if (this.ui.ended) return

    this.layout = { cover, gunVisuals, obstacleAt, sees, squad, lineBodies, bags }
    // The choice screen already looks down the approach, before a chosen tank brings its chase camera.
    const { x, z } = kraljevo.start
    const y = groundHeight(x, z)
    this.camera.position.set(x + 6, y + 5, z - 12)
    this.camera.lookAt(x, y + 1, z + 25)
    const [aside, above, along] = kraljevo.sun.from
    this.sun.target.position.set(x, y, z)
    this.sun.position.set(x + aside, above, z + along)
  }

  handleClick(e) {
    if (e.target.tagName === 'INPUT' && tankChoices.includes(e.target.id)) this.play(e.target.id)
  }

  /**
   * Puts the tank the player chose at the start and the other beside it as an ally (history: the platoon of two), and
   * every fighter of the battle, which fights the tanks from the start.
   */
  async prepare(choice) {
    const { cover, gunVisuals, obstacleAt, sees, squad, lineBodies, bags } = this.layout
    // a tank has no jump, so it fires on Space and brakes by driving back
    this.player = new Tank({ kind: choice, world: this.physics, camera: this.camera, pos: { ...kraljevo.start, y: 1 }, attackKey: 'Space' })
    this.session.scope.add(watchSandbagContacts(this.physics, this.player.body, bags, cover, at => squad.removeSpot(at)))
    this.add(this.player)
    // on a touch screen the right thumb turns the turret
    if (isTouchScreen) this.controllers.push(new TouchLook(this.player))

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
    // a light tank, either of the two
    this.armor = new Health({ maximum: durability.lightTank.health })
    const armored = Object.assign(meshTarget(this.player.mesh, {
      facesPositiveZ: true, takeHit: damage => this.armor.damage(damage), alive: () => this.armor.alive,
    }), { mesh: this.player.mesh })
    this.guns = kraljevo.guns.map((at, i) => {
      const gun = new EnemyGun({ ...at, target: armored, world: this.physics, clock: this.session.clock, mesh: gunVisuals[i].body,
        interval: kraljevo.gunInterval })
      gun.crushedBy(this.player.body)
      this.add(gun, new EnemyGunModel(gun, gunVisuals[i]))
      return gun
    })
    this.enemies = []
    // each holds his fire as a rifleman until the throw has loaded
    this.grenadiers = []
    this.armGrenadiers = () => this.grenadiers.forEach(({ body, model }) => this.arm(body, model, armored, obstacleAt))
    // they fight on their own, line after line, and go no faster than the ground they clear lets them
    const attackers = formation.map(({ description, x, z }) => {
      // they run 6 m/s, as fast as a man can
      const { body, model } = makeCharacter(description,
        { x, z, speed: 3, targets: this.enemies, groundAt: groundHeight, obstacleAt })
      this.addFighter(body, model)
      return new Assault(body, { squad, enemies: this.enemies, sees })
    })
    this.controllers.push(...attackers)
    this.comrades = attackers.map(({ body }) => body)
    const ally = allies[tankChoices.find(kind => kind !== choice)]
    this.ally = new EnemyTank({ mesh: loadedModel(ally.model).clone(), path: kraljevo.ally.path, target: this.guns[0],
      solids: cover, clock: this.session.clock, groundAt: groundHeight, canSee: sees })
    if (ally.army) wearMarkings(this.ally.mesh, ally.model.file, ally.army)
    this.add(this.ally, new EnemyTankModel(this.ally, { partMotion: ally.partMotion }))
    // the German riflemen fire at both tanks too, which their bullets do not harm
    const germanTargets = [tank, meshTarget(this.ally.mesh, { alive: () => this.ally.alive }), ...this.comrades]
    // each holds his post behind his cover, facing down the road (-z), and fights as the insurgents do, from where he
    // stands: a squad with no line to take
    const holding = new Squad({ lines: [], spots: [] })
    const faced = facesInTurn(new Map([[ssSoldier, facedDresses('ssRifleman')], [germanMachineGunner, facedDresses('ssGunner')],
      [germanRifleman, facedDresses('germanRifleman')]]))
    lines.forEach((line, i) => {
      for (const { arm, kind = arm, ...post } of line) {
        const { body, model } = makeCharacter(faced(defenders[kind]),
          { ...post, yaw: Math.PI / 2, targets: germanTargets, groundAt: groundHeight, obstacleAt })
        this.controllers.push(new Assault(body, { squad: holding, enemies: germanTargets, sees }))
        if (kind === 'grenadier') this.grenadiers.push({ body, model })
        this.addFighter(body, model)
        this.enemies.push(body)
        lineBodies[i].push(body)
      }
    })
    // the insurgents wait for the attack already behind their parapet
    for (const attacker of attackers) attacker.takePosition()
    // its shells are laid on the ground, not on the trees and wrecks of the fields
    this.tankGun = new TankGun({ tank: this.player, world: this.physics, targets: [...this.enemies, ...this.guns], clock: this.session.clock,
      groundAt: groundHeight })
    this.add(this.tankGun, new TankGunModel(this.tankGun))
    this.armored = armored
    this.panzers = []
    this.sendPanzers(armored, sees, cover)
    this.loadThrow()
  }

  addFighter(body, model) {
    if (!isHandheld) return this.add(body, model)
    // The model's effects attach to its parent, so the whole visual leaves and enters together.
    const group = new Group().add(model.mesh)
    const radius = Math.max(body.size.height, body.size.length)
    this.fighterViews.push({ group, model, radius })
    this.addToWorld(body, model)
    this.session.scope.add(() => {
      // The ordinary scene cleanup owns any groups that are currently attached.
      if (!group.parent) this.disposeScene(group)
    })
  }

  render() {
    const { camera, fighterViews, fighterFrustum, fighterProjection, fighterBounds } = this
    if (fighterViews.length) {
      camera.updateWorldMatrix(true, false)
      fighterFrustum.setFromProjectionMatrix(fighterProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      for (const { group, model, radius } of fighterViews) {
        fighterBounds.center.copy(model.mesh.position)
        fighterBounds.center.y += radius / 2
        fighterBounds.radius = radius
        if (fighterFrustum.intersectsSphere(fighterBounds)) {
          if (!group.parent) this.addMesh(group)
        } else group.removeFromParent()
      }
    }
    super.render()
  }

  /**
   * Sends the German tanks of `kraljevo.panzers` down the road at their times; each fights the tank, which its shells
   * may strike, and when the game ends it goes with the rest. Only the `cover` that stops bullets stands in the way of
   * their sight and shells; the wire does not hide a tank.
   */
  sendPanzers(target, canSee, cover) {
    const { kind, entries } = kraljevo.panzers
    const { partMotion } = descriptionOf(kind)
    for (const { after, path } of entries) this.session.gameplay.after(after, () => {
      const tank = new EnemyTank({ mesh: loadedModel(vehicles[kind].model).clone(), path, target, solids: cover,
        clock: this.session.clock, kind: vehicles[kind].kind, groundAt: groundHeight, canSee })
      this.tankGun.targets.push(tank)
      this.panzers.push(tank)
      this.add(tank, new EnemyTankModel(tank, { partMotion }))
    })
  }

  /**
   * Each German gun and tank fights the nearer of the two insurgent tanks still standing, and the Renault the nearest
   * German gun or tank in its sight, else the nearest German.
   */
  chooseTargets() {
    const { ally, armored } = this
    const away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
    const nearest = bodies => bodies.filter(body => body.alive)
      .reduce((best, body) => !best || away(ally, body) < away(ally, best) ? body : best, null)
    const armour = [...this.guns, ...this.panzers]
    for (const german of armour) german.target = ally.alive && away(german, ally) < away(german, armored) ? ally : armored
    const machine = nearest(armour)
    ally.target = machine && away(ally, machine) <= enemyTank.sight ? machine : nearest(this.enemies) ?? machine ?? ally.target
  }

  /**
   * Loads the throw of the grenadiers, which they need only when the tank comes within a throw, from the start, so it
   * is there in time even on a slow connection; till then they fight as riflemen, and a failed load is tried again.
   */
  loadThrow() {
    if (this.throwLoad) return
    this.throwLoad = requestClip(germanRifleman.model, germanGrenadier.model.animDict.throw).then(clip => {
      if (!this.session.active) return
      for (const grenadier of this.grenadiers) learnClip(grenadier, 'throw', clip)
      this.armGrenadiers()
    }, () => {
      this.throwLoad = null
    })
  }

  /** The rest of the way in loads once the game runs, the pieces nearest the tank first, wherever it has gone. */
  start() {
    super.start()
    buildRest(this.distantPieces, { from: () => this.player.mesh.position, scope: this.session.presentation })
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

  /**
   * A grenade's burst at `point` takes a fifth of a light tank from the tank close by and kills the men by it, German
   * or insurgent.
   */
  burst(point, tank) {
    for (const { body, damage } of blast(point, [tank, ...this.enemies, ...this.comrades], 'grenade')) body.takeHit(damage)
  }

  update(dt, t) {
    // the battle stands till the tank is chosen
    if (!this.player) return super.update(dt)
    this.chooseTargets()
    super.update(dt)
    this.loadThrow()

    if ((this.player.driving.left || this.player.driving.right) && this.player.speed >= 20)
      this.trackMarks.leave({ mesh: this.player.mesh, wheelMeshes: this.player.wheelMeshes,
        ground: this.trackGround(this.player.mesh.position) })
    this.trackMarks.update(dt)

    this.physics.update(dt)
    // the player turns the turret; the gun rises toward the point the shot would be laid on
    this.player.layGun(this.tankGun.aimPoint(), dt)
    this.smoke?.update(dt, t)
    this.fire?.update(dt, t)

    const { x, z } = this.player.mesh.position
    const [aside, above, along] = kraljevo.sun.from
    this.sun.target.position.set(x, 0, z)
    this.sun.position.set(x + aside, above, z + along)
    // a soldier the tank drives over dies
    for (const enemy of runOver({ x, z, speed: this.player.speed, kind: 'tank' }, this.enemies)) enemy.takeHit(enemy.health.current)

    if (townTaken({ x, z }, this.comrades)) this.victory(text.victory)
    if (this.comrades.every(comrade => comrade.dead)) this.lose(text.comradesFallen)
    if (!this.armor.alive) this.lose(text.tankDestroyed)
  }

  sceneUI() {
    if (!this.player) return ''
    return /* html */`
      ${healthBar(this.armor.current / this.armor.maximum, 'top-right')}
      <div class="top-left ${currentStyleClasses().score}">
        ${powerBar(this.tankGun.powerShare)}
        <div>Comrades: ${this.comrades.filter(comrade => !comrade.dead).length}</div>
      </div>
    `
  }
}
