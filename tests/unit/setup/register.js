import { register } from 'node:module'
import { GlobalRegistrator } from '@happy-dom/global-registrator'

// the published site's address, so the game behaves as for players: on localhost config.js turns on development, where
// a broken optional effect stops the game instead of being skipped
GlobalRegistrator.register({ url: 'https://partisan-games.github.io/' })

// happy-dom lacks screen orientation, which core/io/canvas2d.js and core/Scene3D.js listen to
if (!screen.orientation)
  Object.defineProperty(screen, 'orientation', { value: new EventTarget() })

// happy-dom loads no pictures, and three.js's GLTFLoader waits for a 1 px WebP to load before it reads WebP textures
const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src')
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  ...src,
  set(value) {
    src.set.call(this, value)
    if (!String(value).startsWith('data:image/webp')) return
    this.width = this.height = 1
    queueMicrotask(() => {
      this.onload?.()
      this.dispatchEvent(new Event('load'))
    })
  },
})

register('./resolve.js', import.meta.url)

// after the resolver, which maps three.js imports to libs/
await import('./draco.js')
