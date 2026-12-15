import { MathUtils } from 'three'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'

/**
 * An engine's note that rises with its revs, as the standard way gives them: through each gear, up to the `gears`
 * shares of top speed, from `low` to `high` times its recording's pitch, idling at `idle`, a little higher, `load`, on
 * the gas; it follows the revs within about 1 / `ease` seconds, so that a change of gear drops the note quickly but
 * without a jump.
 */
export const gearedTone = { idle: .8, low: .85, high: 1.3, load: .06, gears: [.2, .4, .65, 1], ease: 8 }

/** The engine's pitch at `speedShare` of its top speed, on the gas or not, in `tone`. */
export function revs(speedShare, onGas, tone = gearedTone) {
  const { idle, low, high, load, gears } = tone
  const share = Math.min(1, speedShare)
  if (share < .02) return idle + (onGas ? load : 0)
  const gear = gears.findIndex(top => share <= top), top = gears.at(gear) ?? 1, from = gears[gear - 1] ?? 0
  return MathUtils.lerp(low, high, MathUtils.clamp((share - from) / (top - from), 0, 1)) + (onGas ? load : 0)
}

/**
 * The running engine of a physics `vehicle`, the looped recording `file` heard from where it is: it is `volume.idle`
 * loud idling and grows with the throttle up to `volume.full`; with a `tone` its note follows its revs, otherwise it
 * keeps the recording's pitch.
 */
export default class EngineSound {
  constructor(vehicle, file, { volume, tone = null }) {
    Object.assign(this, { vehicle, volume, tone })
    this.sound = new Sound(file, { volume: volume.idle, loop: true, profile: 'engine', spatial: audioPoint(vehicle) })
    if (tone) this.sound.pitch = tone.idle
    vehicle.sounds.push(this.sound)
  }

  update(delta) {
    const { vehicle, volume: { idle, full }, tone, sound } = this
    sound.volume = idle + (full - idle) * Math.min(1, Math.abs(vehicle.engineForce) / vehicle.maxEngineForce)
    if (tone) {
      const wanted = revs(Math.abs(vehicle.speed) / vehicle.maxSpeed, vehicle.engineForce > 0, tone)
      sound.pitch += (wanted - sound.pitch) * Math.min(1, delta * tone.ease)
    }
    sound.setPlaying(true)
  }

  stop() {
    this.sound.stop()
  }
}
