/** Scene-owned cache for still images. Consumers own their load callbacks and never change a cached image's source. */
export default function imageAsset(src, gameAssets) {
  const images = gameAssets?.images
  const saved = images?.get(src)
  if (saved) return saved
  const image = new Image()
  image.src = src
  images?.set(src, image)
  return image
}

export function onImageLoad(image, callback) {
  if (image.complete && image.naturalWidth) queueMicrotask(callback)
  else image.addEventListener('load', callback, { once: true })
}
