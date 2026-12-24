const baked = new WeakMap()

/**
 * `image` drawn once through the canvas `filter`, for drawing every frame without it: a filter on a drawing costs a
 * phone a pass over every pixel it covers, each frame. An image not loaded yet is returned as it is, drawing nothing.
 */
export default function filteredImage(image, filter) {
  const width = image?.naturalWidth ?? image?.width, height = image?.naturalHeight ?? image?.height
  if (!filter || filter === 'none' || !width || !height) return image
  let byFilter = baked.get(image)
  if (!byFilter) baked.set(image, byFilter = new Map())
  let canvas = byFilter.get(filter)
  if (!canvas) {
    canvas = Object.assign(document.createElement('canvas'), { width, height })
    const ctx = canvas.getContext('2d')
    ctx.filter = filter
    ctx.drawImage(image, 0, 0)
    byFilter.set(filter, canvas)
  }
  return canvas
}
