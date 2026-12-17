import { smoothstep } from '/core/utils/math.js'
import { ambush } from './Ambush.js'

const crossfade = 1.2
const hold = 4
const fadeOut = .8
export const promoDuration = ambush.end + crossfade + hold + fadeOut

/** The march and the bomber's ambush give way to the brand before the next loop. */
export function promoAt(elapsed) {
  const time = Math.max(0, elapsed) % promoDuration
  return {
    battleTime: Math.min(time, ambush.end),
    showBattle: time < ambush.end,
    sceneFade: smoothstep((time - ambush.fadeAt) / (ambush.end - ambush.fadeAt)),
    logoOpacity: smoothstep((time - ambush.end) / crossfade),
    fade: Math.max(1 - smoothstep(time / .25), smoothstep((time - (promoDuration - fadeOut)) / fadeOut)),
  }
}
