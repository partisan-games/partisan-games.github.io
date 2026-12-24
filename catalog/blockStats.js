export const number = (value, digits = 0) => value.toLocaleString('sr-Latn', { maximumFractionDigits: digits })

const mass = kg => kg >= 1000 ? `${number(kg / 1000, 1)} t` : `${number(kg)} kg`

const span = ([low, high], unit) => `${number(low)}${high === low ? '' : `–${number(high)}`} ${unit}`

/**
 * The block's rows of the catalog's Info, its real values: those of the `firearm` it carries (a record of
 * `weaponStatistics`), its mass, top speed and armament from the shared model statistics, and its bombs; a value it
 * does not have is left out. Its health is the game's, so it stands by its health bar instead.
 */
export function blockStats({ performance, physical }, firearm) {
  return [
    ['Naoružanje', firearm && (firearm.caliber ? `${firearm.name} (${firearm.caliber})` : firearm.name)],
    ['Okvir', firearm?.rounds],
    ['Brzina paljbe', firearm?.rate && span(firearm.rate, 'metaka/min')],
    ['Domet', firearm?.range && span(firearm.range, 'm')],
    ['Masa', physical?.massKg && mass(physical.massKg)],
    ['Brzina', physical?.speedKmh && `${number(physical.speedKmh, 1)} km/h`],
    ['Naoružanje', physical?.armament],
    ['Bombe', performance?.bombs && number(performance.bombs)],
  ].filter(([, value]) => value)
}

/** The sentence that opens the block's Info: its story's own, as a gun's, or its machine's in the model statistics (owner). */
export const blockIntro = (story, { physical } = {}) => story.intro ?? physical?.description
