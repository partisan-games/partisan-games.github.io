import ArtClip from '/core/actor/ArtClip.js'
import MuzzleFlash from '/core/actor/effects/MuzzleFlash.js'
import Sound from '/core/io/audio/SoundSource.js'
import * as art from '/core/actor/soldiers/cetnikArt.js'
import scales from '../scales.js'

const height = 1.8

function soldierStory(role, name, sound) {
  const atlas = art.sheets[role]
  const front = atlas.view === 'front'
  const pxPerMeter = front ? scales.front : scales.side
  return {
    art: atlas, id: front ? 'cetnik-jurisnik-spreda' : role === 'strelac' ? 'cetnik-strelac-bocno' : `cetnik-${role}`, catalogGroup: ['Vojnici', 'Četnici'], name, game: 'Katalog', block: art, pxPerMeter, way: 1,
    create(stage, way = 1) {
      const sheet = new ArtClip(art.sheets[role])
      const { anchor, standingPixels, clips, muzzle } = sheet.art
      const scaleX = height * stage.projection.pxPerMeter / standingPixels
      const { ms, frameColumns, soundFrames = [1] } = clips.attack
      let elapsed = 0
      const frameTimes = ms.map(duration => {
        const start = elapsed / 1000
        elapsed += duration
        return start
      })
      const fireTimes = frameTimes.filter((_, frame) => (frameColumns?.[frame] ?? frame) === 1)
      const soundTimes = soundFrames.map(frame => frameTimes[frame])
      const attackDuration = elapsed / 1000
      const burst = fireTimes.length > 1
      const flash = new MuzzleFlash(stage, front ? { width: 8 } : undefined)
      const shot = new Sound(sound, { profile: 'rifle', volume: .25 })
      const actor = {
        x: stage.width / 2, states: Object.keys(clips), state: 'idle', stateTime: 0,
        afterAttack: 'idle', afterHit: 'idle', children: [sheet, flash], sounds: [shot],
        setState(state) {
          if (!this.states.includes(state) || this.state === 'dead' || this.state === state) return
          if (state === 'attack') this.afterAttack = this.state === 'hit' ? this.afterHit : this.state
          if (state === 'hit') this.afterHit = this.state === 'attack' ? this.afterAttack : this.state
          if (burst && this.state === 'attack' && this.stateTime < attackDuration) shot.stop()
          this.state = state
          this.stateTime = 0
          flash.hide()
        },
        update(dt) {
          const previous = this.stateTime
          this.stateTime += dt
          if (this.state === 'hit') {
            if (this.stateTime >= sheet.seconds('hit')) this.setState(this.afterHit)
            return
          }
          if (this.state !== 'attack') return
          if (this.stateTime >= attackDuration) return this.setState(this.afterAttack)
          const crossed = time => previous < time && this.stateTime >= time
          if (soundTimes.some(crossed)) shot.play()
          const firing = !burst || sheet.sample('attack', this.stateTime).frame === 1
          if (!firing) return flash.hide()
          if (fireTimes.some(crossed)) flash.start({ x: this.x + way * (muzzle[0] - anchor.x) * scaleX,
            y: stage.groundY + (muzzle[1] - anchor.y) * scaleX }, way > 0 ? 0 : Math.PI)
        },
        render(ctx) {
          sheet.draw(ctx, { name: this.state, time: this.stateTime, x: this.x, y: stage.groundY, scaleX, flip: way })
        },
      }
      stage.add(actor)
      return actor
    },
  }
}

export const soldiers = [
  ['strelac', 'Strelac (bočno)', 'rifle.mp3'],
  ['jurisnik', 'Jurišnik (bočno)', 'rifle.mp3'],
  ['mitraljezac', 'Mitraljezac', 'rafal.mp3'],
].map(([role, name, sound]) => {
  const side = soldierStory(role, name, sound)
  if (role !== 'jurisnik') return side
  const front = soldierStory('jurisnikFront', name, sound)
  return { ...side, name: 'Jurišnik', lookLabel: 'Pogled', artViews: art.jurisnikViews,
    looks: [
      { id: 'bocno', name: 'Bočno', value: 'side' },
      { id: 'spreda', name: 'Spreda', value: 'front', aliases: ['cetnik-jurisnik-spreda'] },
    ],
    create: (stage, way, view = 'side') => (view === 'front' ? front : side).create(stage, way),
  }
})
