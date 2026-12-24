import { CanvasTexture, DoubleSide, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three'

/** Pixels per metre of a board's lettering. */
const resolution = 128

/**
 * A painted board `width` by `height` metres with `text` in capitals, a line per line of it, centred on `background`,
 * facing +z, and seen from behind too unless `side` is one.
 */
export default function textBoard(text, { width, height, background = '#efe6cf', color = '#1d1d1d', side = DoubleSide }) {
  const canvas = document.createElement('canvas')
  canvas.width = width * resolution
  canvas.height = height * resolution
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const lines = text.split('\n')
  let size = canvas.height / lines.length * .7
  do ctx.font = `bold ${size}px serif`
  while (lines.some(line => ctx.measureText(line).width > canvas.width * .9) && (size *= .95) > 8)

  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, canvas.height * (i + .5) / lines.length))

  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return new Mesh(new PlaneGeometry(width, height), new MeshLambertMaterial({ map, side }))
}
