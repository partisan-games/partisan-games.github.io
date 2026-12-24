import art from './wreckArt.js'
import { assets } from '/config.js'

const images = new Map()

/** Preload one shared wreck, addressed by the live resource; never resize the live actor. */
export function wreckFor(src) {
  const key = src?.replace(/^.*\/assets\/images\//, '')
  const descriptor = art[key]
  if (!descriptor) return null
  if (!images.has(descriptor.src)) {
    const image = new Image()
    image.src = assets.images + descriptor.src
    images.set(descriptor.src, image)
  }
  return images.get(descriptor.src)
}

/** Painted damage precedes the smoke at half health; individual views may show it earlier. */
export function damageVisible(view) {
  const body = view.body ?? view.damageBody
  return Boolean(body?.alive && body.health.current < body.health.maximum * (view.damagedBelow ?? .6))
}

/** Until the replacement loads keep the previous body, rather than drawing an empty object. */
export function bodyImage(body) {
  const wreck = body.dead && wreckFor(body.sourceImagePath ?? body.image?.src)
  if (wreck?.complete && wreck.naturalWidth > 0) return wreck
  const target = body.body ?? body.damageBody
  const heavy = target?.alive && target.health.current < target.health.maximum / 4 && body.heavyArt?.image
  if (heavy?.complete && heavy.naturalWidth > 0) return heavy
  const damaged = damageVisible(body) && body.damageArt?.image
  return damaged?.complete && damaged.naturalWidth > 0 ? damaged : body.image
}
