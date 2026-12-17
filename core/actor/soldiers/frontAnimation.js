import { clipSeconds } from '../sprites/atlasFrame.js'

/**
 * Which clip of his atlas `art` a soldier seen from the front shows now, and how far into it, the same in 2D and 3D:
 * his fall once dead, a hit for as long as its clip lasts `hitTime` seconds after it, his steps `walkName` keeping pace
 * with the metres `walked`, the first frame of firing while he aims, and while he fires each shot's frames for `burst`
 * seconds of it (all of it without a burst), then at ease; rounds quicker than the drawn firing run it on unbroken.
 */
export default function frontAnimation(body, art, { hitTime, walkName, walked, burst }) {
  const { state, stateTime } = body
  if (body.dead) return { name: 'dead', time: stateTime }
  if (art.clips.hit && hitTime < clipSeconds(art.clips.hit)) return { name: 'hit', time: hitTime }
  if (state === 'move') return { name: walkName, time: walked / art.stride * clipSeconds(art.clips[walkName]) }
  if (state === 'aim') return { name: 'attack', time: 0 }
  if (state === 'attack') {
    // rounds faster than the drawn firing would cut it short each time, so it runs on through the burst
    const time = body.shotInterval < clipSeconds(art.clips.attack) ? stateTime : (stateTime + 1e-9) % body.shotInterval
    return { name: time < (burst ?? Infinity) ? 'attack' : 'idle', time }
  }
  return { name: 'idle', time: stateTime }
}
