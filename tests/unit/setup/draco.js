/**
 * Draco-compressed models decoded in Node: three.js decodes them in a web worker with the WASM decoder it fetches, so
 * here its own worker code runs in this thread on the decoder of draco3dgltf, and every GLTFLoader without a
 * DRACOLoader gets this one, as a test parses a model with a loader of its own.
 */
import { readFileSync } from 'node:fs'
import draco3d from 'draco3dgltf'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const source = readFileSync(new URL('../../../libs/three/examples/jsm/loaders/DRACOLoader.js', import.meta.url), 'utf8')
const replies = new Map()
const self = Object.assign(Object.create(globalThis), {
  postMessage: message => replies.get(message.id)(message),
})
// given its WASM, as under happy-dom the decoder would fetch it from the page
const wasmBinary = readFileSync(new URL('../../../node_modules/draco3dgltf/draco_decoder_gltf.wasm', import.meta.url))
const DracoDecoderModule = config => draco3d.createDecoderModule({ wasmBinary }).then(draco => config.onModuleLoaded(draco))
const send = new Function('self', 'DracoDecoderModule',
  `let onmessage\n${source.slice(source.indexOf('function DRACOWorker()'), source.lastIndexOf('export'))}\nDRACOWorker()\nreturn data => onmessage({ data })`,
)(self, DracoDecoderModule)
send({ type: 'init', decoderConfig: {} })

// the loader's own decoder, fetched for its workers, is not needed
DRACOLoader.prototype.preload = function() {
  return this
}
let tasks = 0
DRACOLoader.prototype.decodeGeometry = function(buffer, taskConfig) {
  const id = tasks++
  return new Promise((resolve, reject) => {
    replies.set(id, message => {
      replies.delete(id)
      if (message.type === 'error') reject(new Error(message.error))
      else resolve(this._createGeometry(message.geometry))
    })
    send({ type: 'decode', id, buffer, taskConfig })
  })
}

const dracoLoader = new DRACOLoader()
const { parse } = GLTFLoader.prototype
GLTFLoader.prototype.parse = function(...args) {
  this.dracoLoader ??= dracoLoader
  return parse.apply(this, args)
}
