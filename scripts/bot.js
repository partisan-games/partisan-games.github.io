/**
 * The difficulty bot ([IGRE](../docs/IGRE.md#sastav-igara)): plays a level `runs` times through the game's own logic, without
 * a browser, each run with its own seed for Math.random, and prints how often and how fast it is won and at what cost.
 * A level is a module of `scripts/bot/` that exports its `tactics` and `play({ tactic })`.
 *
 * npm run bot -- kraljevo [runs] [tactic]
 *
 * The runs play at once, each in a process of its own, and each is told as it ends. A run still playing after
 * `wallLimit` seconds is stopped and told apart as stalled: a fault of the bot, such as a car stuck or waiting
 * forever, not a result of the level.
 */
import { register } from 'node:module'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { availableParallelism, freemem } from 'node:os'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createPageElements } from '../tests/unit/helpers/dom.js'

// before the level's modules load: Ammo needs Node's variables, and the UI looks up its page elements as it loads
register('../tests/unit/setup/ammo-node.js', import.meta.url)
createPageElements()

const seedArgument = process.argv.find(arg => arg.startsWith('--seed='))
const [level = 'kraljevo', runs = '10', tacticName] = process.argv.slice(2).filter(arg => !arg.startsWith('--'))
/** Real seconds a run may take before it counts as stalled; the longest levels take about two minutes a run. */
const wallLimit = 240

const bytesOf = async url => {
  const bytes = await readFile('.' + decodeURI(url))
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
}
// models and motions load from disk as the site serves them; pictures are never drawn, so none is decoded
GLTFLoader.prototype.loadAsync = async url => new GLTFLoader().parseAsync(await bytesOf(url), '')
FBXLoader.prototype.loadAsync = async url => new FBXLoader().parse(await bytesOf(url), '')
THREE.TextureLoader.prototype.load = (url, onLoad) => {
  const texture = new THREE.Texture()
  queueMicrotask(() => onLoad?.(texture))
  return texture
}
THREE.TextureLoader.prototype.loadAsync = async() => new THREE.Texture()
THREE.ImageBitmapLoader.prototype.load = (url, onLoad) => {
  queueMicrotask(() => onLoad?.({ width: 1, height: 1, close() {} }))
  return {}
}

/** Whatever is asked of it, it does nothing and gives itself back, as a drawing no one sees. */
const nothing = new Proxy(() => {}, { get: () => nothing, apply: () => nothing, set: () => true })
// what a level draws on a canvas, as markings and ruts, is only seen; a picture it fills pixel by pixel gets room for them
const { getContext } = HTMLCanvasElement.prototype
HTMLCanvasElement.prototype.getContext = function(type, ...rest) {
  if (type !== '2d') return getContext.call(this, type, ...rest)
  return new Proxy({
    createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
    measureText: text => ({ width: text.length * 10 }),
  }, { get: (target, name) => name in target ? target[name] : nothing, set: () => true })
}

/** Random numbers from `seed`, the same each time for the same seed (mulberry32). */
function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = state + 0x6D2B79F5 >>> 0
    let x = Math.imul(state ^ state >>> 15, state | 1)
    x ^= x + Math.imul(x ^ x >>> 7, x | 61)
    return ((x ^ x >>> 14) >>> 0) / 4294967296
  }
}

const { tactics, play } = await import(`./bot/${level}.js`)
const tactic = tacticName ?? Object.keys(tactics)[0]
if (!tactics[tactic]) throw new Error(`${level} has no tactic ${tactic}: ${Object.keys(tactics).join(', ')}`)

if (seedArgument) {
  Math.random = seeded(Number(seedArgument.slice('--seed='.length)))
  console.log('RESULT ' + JSON.stringify(await play({ tactic: tactics[tactic] })))
  process.exit(0)
}

/** Plays the run of `seed` in a process of its own; gives its result, or null if it stalled. */
function playApart(seed) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1], level, '1', tactic, `--seed=${seed}`],
      { stdio: ['ignore', 'pipe', 'ignore'] })
    let output = ''
    child.stdout.on('data', chunk => {
      output += chunk
    })
    const timer = setTimeout(() => child.kill(), wallLimit * 1000)
    child.on('close', () => {
      clearTimeout(timer)
      const line = output.split('\n').find(text => text.startsWith('RESULT '))
      resolve(line ? JSON.parse(line.slice('RESULT '.length)) : null)
    })
  })
}

const results = [], stalled = []
const seeds = Array.from({ length: Number(runs) }, (_, i) => i + 1)
/**
 * Megabytes a game's process takes, some 300, with room to spare, and the free memory a game waits for before it
 * starts: runs started side by side must not eat the computer's memory (owner, 2026-12-18).
 */
const memory = { game: 400, spare: 4096 }
const roomForGame = () => freemem() / 2 ** 20 > memory.spare + memory.game
const pause = seconds => new Promise(resolve => {
  setTimeout(resolve, seconds * 1000)
})
const waitForRoom = async() => {
  while (!roomForGame()) await pause(1)
}
// the games start a second apart, so each sees the memory the ones before it took
const workers = Array.from({ length: Math.min(seeds.length, Math.max(1, availableParallelism() - 2)) }, async(_, i) => {
  await pause(i)
  for (let seed = seeds.shift(); seed; seed = seeds.shift()) {
    await waitForRoom()
    const result = await playApart(seed)
    if (!result) {
      stalled.push(seed)
      console.log(`${seed}: stalled, stopped after ${wallLimit} s`)
      continue
    }
    results.push(result)
    const { won, time, text, ...measures } = result
    console.log(`${seed}: ${won ? 'won' : 'lost'} at ${time.toFixed(0)} s, ${text} ${JSON.stringify(measures)}`)
  }
})
await Promise.all(workers)

const mean = values => values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : NaN
const won = results.filter(result => result.won)
// the level's own measures, such as what is left of the player, as their mean over the won games
const measured = Object.keys(results[0] ?? {}).filter(name => !['won', 'text', 'time'].includes(name))
console.log(`\n${level}, ${tactic}: won ${won.length} of ${results.length}` +
  `, ${mean(won.map(({ time }) => time)).toFixed(0)} s to win` +
  measured.map(name => `, ${name} ${mean(won.map(result => result[name])).toFixed(2)}`).join(''))
const reasons = Object.groupBy(results.filter(result => !result.won), ({ text }) => text)
for (const [text, lost] of Object.entries(reasons)) console.log(`lost ${lost.length}: ${text}`)
if (stalled.length) console.log(`stalled ${stalled.length}, not counted: seeds ${stalled.join(', ')}`)
process.exit(0)
