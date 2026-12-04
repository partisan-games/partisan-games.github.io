import { Vector3 } from 'three'

/** The marks' red, their size and how far an arrow keeps from the screen's edge, in pixels. */
const red = 'rgba(230, 20, 20, 0.9)'
const size = 11
const margin = 28
/** How far over an enemy's head his mark is, in metres. */
const overHead = .6

const style = 'position: absolute; left: 0; top: 0; pointer-events: none; display: block; background: transparent;'

/**
 * Where the mark of a point stands on a screen `width` by `height`, from where the camera projects it, `ndc` (x and y
 * from -1 to 1 across the view, z over 1 behind the camera): over the point while it is on the screen, else at the
 * edge the way to it, an arrow pointing at its `angle`, 0 to the right and y down.
 */
export function markAt(ndc, width, height) {
  const behind = ndc.z > 1
  // behind the camera the projection turns the point round the middle of the view
  const x = behind ? -ndc.x : ndc.x, y = behind ? -ndc.y : ndc.y
  if (!behind && Math.abs(x) <= 1 && Math.abs(y) <= 1)
    return { x: (x + 1) / 2 * width, y: (1 - y) / 2 * height, onScreen: true }
  const dx = x * width / 2
  let dy = -y * height / 2
  // one straight behind is behind him, down
  if (!dx && !dy) dy = 1
  const reach = Math.min((width / 2 - margin) / Math.abs(dx || 1e-9), (height / 2 - margin) / Math.abs(dy || 1e-9))
  return { x: width / 2 + dx * reach, y: height / 2 + dy * reach, angle: Math.atan2(dy, dx), onScreen: false }
}

/**
 * Red marks over the enemies who fire at the train, seen through the haze and over their cover, so the gunner knows
 * whom to shoot and where; one out of his view has an arrow at the screen's edge the way to him.
 */
export default class EnemyMarks {
  constructor() {
    this.canvas = Object.assign(document.createElement('canvas'), { width: window.innerWidth, height: window.innerHeight })
    this.canvas.style = style
    document.body.append(this.canvas)
  }

  /** Marks the `bodies` as the `camera` sees them. */
  draw(camera, bodies) {
    const { canvas } = this
    const width = window.innerWidth, height = window.innerHeight
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    camera.updateMatrixWorld()
    ctx.fillStyle = red
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)'
    ctx.lineWidth = 2
    for (const body of bodies) {
      const head = new Vector3(body.x, body.y + body.size.height / 2 + overHead, body.z).project(camera)
      const mark = markAt(head, width, height)
      ctx.save()
      ctx.translate(mark.x, mark.y)
      // over him a triangle points down at him; an arrow points the way to him
      ctx.rotate(mark.onScreen ? Math.PI / 2 : mark.angle)
      ctx.beginPath()
      ctx.moveTo(size, 0)
      ctx.lineTo(-size, -size * .8)
      ctx.lineTo(-size, size * .8)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
  }

  end() {
    this.canvas.remove()
  }
}
