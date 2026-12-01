import GameObject2D from '/core/actor/GameObject2D.js'
import ArtClip from '/core/actor/ArtClip.js'

/** Plays the existing atlas clips in place, without a gameplay body or state transitions. */
export default class ArtPreview2D extends GameObject2D {
  constructor(art, { x, y, pxPerMeter, height, way = 1 }) {
    super(null, { x, y, width: pxPerMeter, height: pxPerMeter * height })
    Object.assign(this, { art, way })
    this.sheets = [art, ...art.parts ?? []].map(part => new ArtClip(part))
    this.children.push(...this.sheets)
    this.clips = new Map()
    for (const sheet of this.sheets) for (const name of Object.keys(sheet.art.clips))
      if (!this.clips.has(name)) this.clips.set(name, { sheet, name })
    for (const [name, reverseOf] of [['kneel', 'standUp'], ['standUp', 'kneel']])
      if (!this.clips.has(name) && this.clips.has(reverseOf))
        this.clips.set(name, { ...this.clips.get(reverseOf), reverse: true })
    this.states = [...this.clips.keys()]
    this.setState(this.clips.has('idle') ? 'idle' : this.states[0])
  }

  get image() {
    return this.clips?.get(this.state)?.sheet.image
  }

  setState(name) {
    if (!this.clips.has(name)) return
    this.state = name
    this.elapsed = 0
  }

  update(dt) {
    this.elapsed += dt
  }

  render(ctx) {
    if (!this.visible) return
    const { sheet, name, reverse } = this.clips.get(this.state)
    const { anchor, bounds: [left, top, right, bottom] } = sheet.art
    const scale = this.height / (bottom - top)
    sheet.draw(ctx, { name, reverse, time: this.elapsed, flip: this.way, scaleX: scale,
      x: this.x + this.way * (anchor.x - (left + right) / 2) * scale,
      y: this.y + (anchor.y - bottom) * scale })
  }
}
