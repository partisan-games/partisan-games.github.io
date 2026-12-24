import * as THREE from 'three'
import { createCrate } from '/core3d/geometry/index.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import { learnClip, requestClip } from '/core3d/actor/characters/laterClips.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { figureOf as bookFigure } from '/core3d/actor/looks/lookBook.js'
import { figureOf, later, shown, shownBy, wholeOf } from './men.js'
import { poses } from './settings.js'

/**
 * The partisans of `scene`, the riders and those who stay at the station: each man's model and the figure of his first
 * clips, by his body (`models`, `figures`), the crouch of each whose pose's clip plays as it, which he takes in the
 * fight (`crouches`), and the clips of each part of `later` by the figure, once they have come (`learned`), and the
 * loads on their way (`loading`).
 */
export default class Fighters {
  constructor(scene) {
    this.scene = scene
    this.outfits = new Map()
    this.models = new Map()
    this.figures = new Map()
    this.crouches = new Map()
    this.learned = {}
    this.loading = {}
  }

  /**
   * A partisan in his `look`, with his `face` of the worker's if in the worker's clothes, or a `woman` in her own
   * clothes of her `look`, at `x`, `z` of `parent` on the ground it gives, facing `yaw` turned by his own `turn`, in his `pose`, which
   * he takes at once unless `later`: its resting clip plays as his crouch and its gesture, once it has come (`teach`),
   * as his special.
   */
  make({ character, look, woman, face, x, z, groundAt = () => 0, pose = 'stand', turn = 0, later = false }, parent, yaw) {
    const { rest } = poses[pose]
    const { body, model } = makeCharacter(figureOf({ character, look, woman }, pose), { x, z, groundAt })
    if (rest) {
      this.crouches.set(body, model.anim.actions.crouch)
      model.anim.actions.crouch = model.anim.actions[rest]
    }
    body.yaw = yaw + turn
    body.pose = pose
    if (rest && !later) body.crouched = true
    if (look || face || woman) {
      const { outfit, hatColor, dress } = bookFigure(woman ?? character, look, face ? { face } : {})
      dressFighter(model.mesh, outfit, this.outfits, hatColor)
      dress?.(model.mesh)
    }
    this.scene.add(body, model)
    this.models.set(body, model)
    this.figures.set(body, shownBy({ character, look, woman }))
    parent.add(model.mesh)
    return body
  }

  /** The crate a man of a sitting pose sits on, under him, a little behind where he faces, on `parent`. */
  seat({ pose, x, z, yaw, groundAt }, parent) {
    const height = poses[pose].seat
    if (!height) return
    const crate = createCrate({ width: .55, height, depth: .45 })
    // the crate's box stands on its bottom
    crate.position.set(x - Math.cos(yaw) * .12, groundAt(x, z), z + Math.sin(yaw) * .12)
    crate.rotation.y = yaw
    parent.add(crate)
  }

  /** A man puts the gun in his hands down on the ground of `parent` at his side, lying on its flattest side. */
  putDownGun(body, parent = this.scene.scene) {
    const { anim } = this.models.get(body)
    const gun = anim?.twoHandedWeapon
    if (!gun) return
    const size = gun.getWorldScale(new THREE.Vector3())
    anim.hold(null)
    gun.position.set(0, 0, 0)
    gun.quaternion.identity()
    gun.scale.copy(size)
    // its thinnest side down, turned with him
    const sides = new THREE.Box3().setFromObject(gun).getSize(new THREE.Vector3()).toArray()
    const thinnest = sides.indexOf(Math.min(...sides))
    const flat = new THREE.Euler(thinnest === 2 ? Math.PI / 2 : 0, 0, thinnest === 0 ? Math.PI / 2 : 0)
    gun.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), body.yaw).multiply(new THREE.Quaternion().setFromEuler(flat))
    const side = .5, x = body.x + Math.sin(body.yaw) * side, z = body.z + Math.cos(body.yaw) * side
    gun.position.set(x, 0, z)
    const box = new THREE.Box3().setFromObject(gun)
    gun.position.y = body.groundAt(x, z) - box.min.y
    parent.add(gun)
  }

  /**
   * A rider takes up his gun, if he had put it down, and the pose he ducks into between shots: his pose's, else his gun
   * held aimed crouched (owner), a machine gun's crouch being that already.
   */
  takeCover(boarder) {
    const { body, man } = boarder
    const model = this.models.get(body), { actions } = model.anim
    if (!model.anim.weapon) model.anim.hold(figureOf(man).twoHandedWeapon)
    const { duck } = poses[man.pose ?? 'stand']
    const aimed = model.anim.weapon?.carries?.includes('machineGun') ? null : actions.crouchAim
    const ducking = duck ? actions[duck] : aimed ?? this.crouches.get(body)
    if (ducking && ducking !== actions.crouch) {
      const resting = actions.crouch
      actions.crouch = ducking
      if (model.clip === 'crouch') ducking.reset().play().crossFadeFrom(resting, .25)
    }
  }

  /**
   * Loads `part` of `later` in the background, from the picture on, unless it has come or is on its way: its clips for
   * each figure the men are, and the models that come with it; once in, every man learns its clips. Until then the
   * game does not ask for them; a failed load is tried again as the game next asks.
   */
  loadLater(part) {
    if (this.learned[part] || this.loading[part]) return
    const { clips, models } = later[part]
    // the clip of each move by the name the whole figure gives it, fitted to the figure of the first clips, which has loaded
    const clipsOf = figure => Promise.all(clips.map(state => requestClip(figure.model, wholeOf.get(figure).model.animDict[state])))
    this.loading[part] = Promise.all([models?.(), Promise.all(shown.map(clipsOf))])
      .then(([, loaded]) => {
        if (!this.scene.session.active) return
        this.learned[part] = new Map(shown.map((figure, i) => [figure, loaded[i]]))
        for (const body of this.models.keys()) this.teach(body, part)
      }, () => {
        this.loading[part] = null
      })
  }

  /** Teaches a man, by his `body`, the clips of `part` of `later`, the farewell's gesture of his pose as his special. */
  teach(body, part) {
    const model = this.models.get(body), loaded = this.learned[part].get(this.figures.get(body))
    const { clips } = later[part]
    clips.forEach((state, i) => learnClip({ body, model }, state, loaded[i]))
    const { gesture } = poses[body.pose]
    if (gesture && clips.includes(gesture)) learnClip({ body, model }, 'special', loaded[clips.indexOf(gesture)])
  }
}
