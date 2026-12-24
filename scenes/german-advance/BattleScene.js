import World from '/core/World.js'
import Renderer2D from '/core/Renderer2D.js'
import SideSoldier, { sideSoldiers, grenadeThrow, shot } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { grenadierArt } from '/core/actor/soldiers/grenadierArt.js'
import createAdvanceActor from '/core/actor/createAdvanceActor.js'
import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import art from '/core/actor/advanceArt.js'
import { hits } from '/core/gameplay/durability.js'
import imageReady from '/core/io/imageReady.js'
import { canvas2d } from '/core/io/canvas2d.js'
import { ambush } from './Ambush.js'
import { cameraAt, soldiers, tankAt, tanks } from './Battle.js'
import { focalLength, horizon, width } from './Meadow.js'
import blast from '/core/gameplay/blast.js'

const kinds = { rifleman: sideSoldiers.germanInfantry, gunner: sideSoldiers.germanGunner,
  backpack: sideSoldiers.germanPackInfantry, officer: sideSoldiers.germanOfficer }
const step = 1 / 60

export default class BattleScene {
  constructor() {
    this.renderer = new Renderer2D({ canvas: canvas2d })
    this.reset()
  }

  reset() {
    this.world?.end()
    this.world = new World()
    this.tick = 0
    this.time = 0
    this.guard = null
    this.infantry = soldiers.map(spec => {
      const source = kinds[spec.kind]
      const kind = source.weapon ? { ...source, weapon: { ...source.weapon, bullets: false } } : source
      const body = new SideSoldier({ kind, x: spec.x, z: spec.z, groundAt: () => 0 })
      body.face(-1)
      // one who stops to fire walks the faster between his shots, keeping his pace with the ranks
      body.speed = spec.interval ? spec.speed * spec.interval / (spec.interval - shot.aim - shot.after) : spec.speed
      const view = this.addSoldier(body, art[spec.kind])
      return { spec, body, view }
    })
    this.tanks = tanks.map(spec => {
      const place = { x: 0, feet: 0, pixelsPerMeter: 1, direction: -1 }
      const actor = createAdvanceActor('tank', place)
      actor.setState('move')
      actor.stateTime = spec.phase
      actor.crewTime = spec.crewPhase
      actor.crewVisible = spec.crewVisible
      actor.layer = spec.z
      this.world.add(actor)
      return { spec, actor, x: spec.x, z: spec.z }
    })
    this.bomber = new SideSoldier({ kind: sideSoldiers.grenadier, x: ambush.hiddenX, z: ambush.z,
      groundAt: () => 0, grenades: 1, onBurst: point => this.blast(point) })
    this.bomberView = this.addSoldier(this.bomber, grenadierArt)
    this.bomberView.hide()
    this.cover = new GameObject2D('game-ready/scenery/shumarak.webp', { z: ambush.cover.z })
    this.world.add(this.cover)
    this.placeActors()
  }

  projection(owner, ground = false) {
    return {
      point: point => this.project(point, ground),
      length: metres => metres * this.project(owner).scale,
      mirrored: body => body.forward < 0,
      angle: yaw => Math.cos(yaw) < 0 ? Math.PI : 0,
    }
  }

  addSoldier(body, actorArt) {
    const view = new SideSoldierSprite(body, { art: actorArt, projection: this.projection(body), z: body.z })
    if (body.grenade) {
      const grenadeView = view.children.find(child => child.grenade === body.grenade)
      grenadeView.projection = this.projection(body.grenade, true)
    }
    this.world.add(body, view)
    return view
  }

  async init() {
    const load = object => [
      ...object.image ? [imageReady(object.image, object.imageLoaded)] : [],
      ...object.children?.flatMap(load) ?? [],
    ]
    await Promise.all(this.world.objects.flatMap(load))
  }

  project(point, ground = false) {
    const [cameraX, cameraY, cameraZ] = cameraAt(this.time)
    const distance = point.z - cameraZ
    const scale = distance > .32 ? focalLength / distance : 0
    return { x: width / 2 + (point.x - cameraX) * scale,
      y: horizon + (cameraY - (ground ? 0 : point.y ?? 0)) * scale, scale }
  }

  placeActors() {
    for (const tank of this.tanks) {
      const { x, y, scale } = this.project({ x: tank.x, z: tank.z })
      tank.actor.x = x
      tank.actor.place.feet = y
      tank.actor.place.pixelsPerMeter = scale
    }
    const cover = this.project(ambush.cover)
    this.cover.width = ambush.cover.width * cover.scale
    this.cover.height = ambush.cover.height * cover.scale
    this.cover.setPosition(cover.x, cover.y - this.cover.height / 2, ambush.cover.z)
  }

  blast(point) {
    const target = this.tanks.at(-1)
    if (Math.abs(point.x - target.x) < 2.5 && Math.abs(point.z - target.z) < 1.5)
      target.actor.takeHit(hits.grenade.damage)
    for (const { body, damage } of blast(point, this.infantry.map(({ body }) => body), 'grenade'))
      body.takeHit(damage, this.bomber)

  }

  direct() {
    if (this.time >= ambush.start) this.bomberView.show()
    if (this.time >= ambush.start && !this.guard) {
      const distance = body => Math.hypot(body.x - this.bomber.x, body.z - this.bomber.z)
      this.guard = this.infantry.reduce((nearest, soldier) => distance(soldier.body) < distance(nearest.body) ? soldier : nearest).body
    }
    for (const { body, spec } of this.infantry) {
      if (body.dead) continue
      const officer = spec.kind === 'officer' && spec.group === tanks.at(-1).group
      const notices = (body === this.guard || officer) && this.time >= ambush.noticeAt
      if (notices || this.time >= ambush.reactAt && spec.group === tanks.at(-1).group) {
        body.face(this.bomber.x - body.x)
        if (body.kind.weapon) body.aimAt(this.bomber)
        body.setState(body.kind.weapon ? 'attack' : 'special')
        continue
      }
      const signal = spec.signals?.some(at => this.time >= at && this.time < at + 1.4)
      const age = this.time - spec.phase
      const due = age >= 0 && age % spec.interval < step
      const lowering = spec.crouchAt !== undefined && this.time >= spec.crouchAt && body.standing
      if (lowering) body.setState('kneel')
      else if (due) body.fireOnce()
      else if (!['kneel', 'standUp', 'attack'].includes(body.state)) body.setState(signal ? 'special' : 'move')
    }
    if (this.time >= ambush.start && this.time < ambush.start + ambush.enter) {
      this.bomber.speed = (ambush.x - ambush.hiddenX) / ambush.enter
      this.bomber.setState('move')
    } else if (this.time < ambush.throwAt) this.bomber.setState('idle')
    else if (this.bomber.grenades > 0 && this.bomber.state !== 'attack') {
      const target = this.tanks.at(-1)
      const impactX = target.x - target.spec.speed * (grenadeThrow.release + grenadeThrow.flight)
      const reach = impactX - this.bomber.x
      this.bomber.shoot((reach - grenadeThrow.short) / (grenadeThrow.ahead - grenadeThrow.short))
    }
    for (const tank of this.tanks) if (!tank.actor.destroyed) tank.x = tankAt(tank.spec, this.time).x
  }

  seek(time) {
    const tick = Math.floor(time / step + 1e-7)
    if (tick < this.tick) this.reset()
    while (this.tick < tick) {
      this.time = this.tick * step
      this.direct()
      this.placeActors()
      this.world.update(step)
      this.tick++
    }
    this.time = time
    this.placeActors()
    // Refit at the exact camera time without advancing any action on a paused redraw.
    for (const { view } of this.infantry) view.fit()
    this.bomberView.fit()
  }

  render() {
    const behindCamera = this.infantry.filter(({ body }) => !this.project(body).scale)
    for (const { view } of behindCamera) view.visible = false
    this.renderer.drawObjects(this.world.objects)
    for (const { view } of behindCamera) view.visible = true
  }
}
