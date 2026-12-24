import BodySprite from '/core/actor/sprites/BodySprite.js'
import ArtClip, { atlasAssetSize } from '/core/actor/sprites/ArtClip.js'

/** Standing and working poses share the first row. The next two rows contain each crew's fall. */
export const mortarCrewArt = {
  view: 'side',
  src: 'game-ready/artiljerija/minobacac/posada-sprites.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 110, y: 196 },
}
const pose = column => ({ ms: [1], frameColumns: [column] })
const deathMs = [100, 120, 140, 140, 160, 180]
const clips = (start, deathRow) => ({
  idle: pose(start), attack: pose(start + 1), load: pose(start + 2),
  dead: { row: deathRow, ms: deathMs },
})
const italianClips = clips(0, 1), partisanClips = clips(3, 2)

/**
 * How a mortar crewman looks, partisan or `italian`, standing on the body's bottom: standing by, kneeling with a bomb
 * while the shot is charged, reaching to drop it as it fires, and falling in the same uniform.
 */
export default class MortarCrewSprite extends BodySprite {
  constructor(body, { italian = false, projection, camera }) {
    super(body, null, { projection, camera })
    this.sheet = new ArtClip({ ...mortarCrewArt, clips: italian ? italianClips : partisanClips },
      { gameAssets: camera?.gameAssets, assetSize: atlasAssetSize(mortarCrewArt.height * projection.length(.01), mortarCrewArt.height) })
    this.children.push(this.sheet)
  }

  render(ctx) {
    if (!this.shown) return
    const { body, projection } = this
    const name = body.dead ? 'dead' : body.state
    this.sheet.draw(ctx, { name, time: body.stateTime, x: this.x, y: this.y + this.height / 2,
      scaleX: projection.length(.01), flip: this.flipY })
  }
}
