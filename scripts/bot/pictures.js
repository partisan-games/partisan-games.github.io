/**
 * The page a 2D game draws on, for the difficulty bot: its elements, and pictures that load at their real size, read
 * from the file, as in a browser, so the game's sprites measure as they do there.
 */
import sharp from 'sharp'
import { createPageElements } from '../../tests/unit/helpers/dom.js'

createPageElements()

globalThis.Image = class extends EventTarget {
  naturalWidth = 0
  naturalHeight = 0
  set src(url) {
    this.url = url
    sharp('.' + decodeURI(url)).metadata().then(({ width, height }) => {
      Object.assign(this, { naturalWidth: width, naturalHeight: height, complete: true })
      this.onload?.()
      this.dispatchEvent(new Event('load'))
    })
  }
  get src() {
    return this.url
  }
  decode() {
    return Promise.resolve()
  }
}

/** Waits till every one of `items` has its picture's size. */
export async function sized(items) {
  while (!items.every(item => item.width))
    await new Promise(resolve => {
      setImmediate(resolve)
    })
}
