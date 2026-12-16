import SceneManager from '/scenes/SceneManager.js'

/** Bounded read-only audio instrumentation; restores wrapped methods when done. */
export default async function diagnose() {
  const scene = SceneManager.instance.scene
  const sound = scene.gunnerView.shotSound
  const engine = scene.sceneAudio.engine
  const events = [], timeline = []
  const start = performance.now()
  const originalPlay = sound.play
  const snapshot = () => ({
    time: Math.round(performance.now() - start), state: scene.session.state,
    shots: scene.mitraljezac.shotsFired, seen: scene.gunnerView.shotsSeen,
    bound: Boolean(sound.playback), active: sound.active,
    registered: scene.sceneAudio.sounds.has(sound), context: engine.context?.state,
    master: engine.master?.gain.value, volume: engine.volume,
    listener: { ...scene.playerView.position }, source: { ...scene.gunnerView.position },
  })
  sound.play = function() {
    const voice = originalPlay.call(this)
    const event = { ...snapshot(), voiceCreated: Boolean(voice) }
    events.push(event)
    if (voice) setTimeout(() => Object.assign(event, {
      native: voice.isRunning(), pending: Boolean(voice.pending), disposed: voice.disposed,
      loudness: voice.loudness, gain: voice.spatialState?.gain,
      targetGain: voice.spatialState?.targetGain, distance: voice.spatialState?.distance,
      screen: voice.spatialState?.screen, pan: voice.spatialState?.pan,
      output: voice.processing?.values, audible: engine.budget.audibility(voice),
    }), 60)
    return voice
  }
  const context = engine.context
  const analyser = context?.createAnalyser()
  if (analyser) {
    analyser.fftSize = 2048
    engine.master.connect(analyser)
  }
  const data = analyser && new Float32Array(analyser.fftSize)
  let peak = 0
  const meter = setInterval(() => {
    if (!analyser) return
    analyser.getFloatTimeDomainData(data)
    for (const value of data) peak = Math.max(peak, Math.abs(value))
  }, 10)
  const sample = setInterval(() => timeline.push(snapshot()), 1000)
  timeline.push(snapshot())
  try {
    await new Promise(resolve => setTimeout(resolve, 12000))
    return { file: sound.file, final: snapshot(), peak, peakDb: peak ? 20 * Math.log10(peak) : null, events, timeline }
  } finally {
    sound.play = originalPlay
    clearInterval(meter)
    clearInterval(sample)
    if (analyser) engine.master.disconnect(analyser)
  }
}
