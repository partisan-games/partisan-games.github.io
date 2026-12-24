import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const motions = 'assets/models/character/soldier/animations/'

/** The GLB file at `path` from the project's root, read as the game reads it. */
async function parseGlb(path) {
  const bytes = await readFile(path)
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
}

/** The clip of the soldiers' shared motion `name`, read from its file as the game reads it, named after it. */
export async function motionClip(name) {
  const { animations: [clip] } = await parseGlb(`${motions}${name}.glb`)
  return Object.assign(clip, { name })
}

/**
 * Motion files load from disk, as the site serves them; every other GLB loads as it did before, so a test that has its
 * own GLB stand-ins calls this after it sets them up.
 */
export function motionFilesFromDisk(t) {
  const before = GLTFLoader.prototype.loadAsync
  t.mock.method(GLTFLoader.prototype, 'loadAsync', /** @this {GLTFLoader} */ function(url, ...rest) {
    const path = decodeURI(url).replace(/^\//, '')
    return path.includes('/animations/') ? parseGlb(path) : before.call(this, url, ...rest)
  })
}
