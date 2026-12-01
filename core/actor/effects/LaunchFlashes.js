import MuzzleFlash, { flashWidths } from './MuzzleFlash.js'

/**
 * A flash where each round of the `pools` (each a `ProjectilePool`) leaves its gun, pointing the way it flew, for the
 * `sprite` of the body that fires them, through its `projection` (`point`, `angle(yaw, pitch)`); none once the body is
 * dead. Each flash is `width` metres wide at the sprite's scale, a small arm's unless given; spare ones are used again.
 */
export default class LaunchFlashes {
  constructor(sprite, pools, { width = flashWidths.smallArm } = {}) {
    Object.assign(this, { sprite, pools, width })
    this.children = []
    this.seen = pools.map(pool => pool.launches)
  }

  update() {
    this.pools.forEach((pool, index) => {
      if (this.sprite.body.alive)
        for (const { launched } of pool.projectiles) if (launched?.number > this.seen[index]) this.flashAt(launched)
      this.seen[index] = pool.launches
    })
  }

  flashAt({ x, y, z, yaw, pitch }) {
    const { projection, camera } = this.sprite
    let flash = this.children.find(spare => !spare.visible)
    if (!flash) {
      flash = new MuzzleFlash(camera ?? { cameraX: 0, cameraY: 0 })
      this.children.push(flash)
    }
    flash.start(projection.point({ x, y, z }), projection.angle(yaw, pitch), projection.length(this.width))
  }
}

/** A gun's flash. */
export const cannonFlash = { width: flashWidths.cannon }
