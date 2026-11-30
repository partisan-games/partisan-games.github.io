import { ambush } from './Ambush.js'

const crossfade = 1.2
const hold = 4
const fadeOut = .8
export const promoDuration = ambush.end + crossfade + hold + fadeOut

const smooth = value => {
  const clamped = Math.max(0, Math.min(1, value))
  return clamped * clamped * (3 - 2 * clamped)
}

/** The march and the bomber's ambush give way to the brand before the next loop. */
export function promoAt(elapsed) {
  const time = Math.max(0, elapsed) % promoDuration
  return {
    battleTime: Math.min(time, ambush.end),
    showBattle: time < ambush.end,
    sceneFade: smooth((time - ambush.fadeAt) / (ambush.end - ambush.fadeAt)),
    logoOpacity: smooth((time - ambush.end) / crossfade),
    fade: Math.max(1 - smooth(time / .25), smooth((time - (promoDuration - fadeOut)) / fadeOut)),
  }
}
