import { test } from 'node:test'
import assert from 'node:assert/strict'
import TrainSounds, { trainSounds } from '/core3d/actor/derived/TrainSounds.js'

const rail = 12
/** The train's sounds, recording what it plays, file by file. */
function sounds() {
  const played = []
  const train = new TrainSounds({ emit: (file, options) => played.push({ file, ...options }), rail, random: () => 0 })
  const count = file => played.filter(sound => sound.file === file).length
  /** Runs it at `speed` m/s for `seconds`, from where it is. */
  const run = (speed, seconds) => {
    for (let i = 0; i < seconds * 30; i++) train.update(1 / 30, train.travel + speed / 30)
  }
  return { train, played, count, run }
}

test('the steam quickens with the train: a chuff for so many metres, whatever its speed', () => {
  const { count, run } = sounds()
  run(2, 10)
  const slow = count(trainSounds.chuff.file)
  run(8, 10)
  // a chuff more or less, as the last mark falls a hair short or past
  assert.ok(Math.abs(slow - 20 / trainSounds.chuff.apart) <= 1)
  assert.ok(Math.abs(count(trainSounds.chuff.file) - slow - 80 / trainSounds.chuff.apart) <= 1)
})

test('the wheels clack twice at each rail joint, once under each bogie, and never on a standing train', () => {
  const { count, run } = sounds()
  run(0, 5)
  assert.equal(count(trainSounds.wheels.file), 0)
  run(6, 10)
  assert.ok(Math.abs(count(trainSounds.wheels.file) - 2 * 60 / rail) <= 1)
})

test('a jump down the line, as a skipped picture, sounds no backlog', () => {
  const { train, played } = sounds()
  train.update(1 / 30, 35)
  assert.equal(played.length, 0)
})

test('on leaving the whistle blows one long and two short, and may play before the start', () => {
  const { train, played, run } = sounds()
  train.whistle('depart')
  run(0, 3)
  const { long, short } = trainSounds.whistle
  assert.deepEqual(played.map(({ file }) => file), [long, short, short])
  assert.ok(played.every(({ beforeStart, profile }) => beforeStart && profile === 'ambience'))
})

test('before the felled fir the whistle blows one long as the train stops and two short as it goes on (owner)', () => {
  const { train, played, run } = sounds()
  const { long, short } = trainSounds.whistle
  train.whistle('stop')
  run(0, 3)
  assert.deepEqual(played.map(({ file }) => file), [long])
  train.whistle('go')
  run(0, 3)
  assert.deepEqual(played.map(({ file }) => file), [long, short, short])
})

test('the steam sounds farther off at the gun than beside the locomotive', () => {
  const { train, played, run } = sounds()
  run(8, 1)
  train.atGun()
  run(8, 1)
  const chuffs = played.filter(({ file }) => file === trainSounds.chuff.file)
  assert.equal(chuffs[0].volume, 1)
  assert.equal(chuffs.at(-1).volume, trainSounds.chuff.fight)
})
