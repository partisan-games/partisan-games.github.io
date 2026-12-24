import config from '/config.js'
import siteStorage from './siteStorage.js'

const storageKey = 'partisan-games-settings'

/** Player settings shared by every game; `config` keeps the defaults and the current values. */
function read(storage) {
  try {
    return JSON.parse(storage.getItem(storageKey)) ?? {}
  } catch {
    return {}
  }
}

function write(storage, settings) {
  storage.setItem(storageKey, JSON.stringify(settings))
}

const clampVolume = value => Math.max(0, Math.min(1, Number(value)))

/** Applies saved settings to `config` once, when the first game's UI loads. */
export function loadSettings(storage = siteStorage) {
  const { volume } = read(storage)
  if (volume != null && Number.isFinite(Number(volume))) config.volume = clampVolume(volume)
}

export function setVolume(value, storage = siteStorage) {
  if (!Number.isFinite(Number(value))) return
  config.volume = clampVolume(value)
  saveSetting('volume', config.volume, storage)
}

/** One saved setting, or undefined. */
export const readSetting = (key, storage = siteStorage) => read(storage)[key]

/** Saves one setting and keeps the others. */
export function saveSetting(key, value, storage = siteStorage) {
  write(storage, { ...read(storage), [key]: value })
}

loadSettings()
