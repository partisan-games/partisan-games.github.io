import modelStatistics from '../../data/modelStatistics.json' with { type: 'json' }
import { toughness } from './durability.js'

/**
 * How each model moves and fights, the values agreed for the games from the real ones in modelStatistics, shared by its 2D and 3D
 * views. Speed and firepower are shares of the plain body of its kind, a tank's that of its shells against a 75 mm one; its health
 * and the share of a bullet it takes are its kind's on the shared scale of `durability`. A model not listed moves and
 * fights as the plain one.
 */
export const modelPerformance = {
  spitfire: { speed: 1.1, ...toughness('fighter'), firepower: 1.2, bombs: 2, physical: modelStatistics.spitfire },
  hurricane: { speed: 1, ...toughness('fighter'), firepower: 1.3, bombs: 4, physical: modelStatistics.hurricane },
  breguet: { speed: .7, ...toughness('lightPlane'), firepower: .6, bombs: 5, physical: modelStatistics.breguet },
  yak: { speed: 1.15, ...toughness('fighter'), firepower: 1.1, bombs: 2, physical: modelStatistics.yak },
  il2: { physical: modelStatistics.il2 },
  // Ratweek's planes, against the B-24: firepower from their guns, `bombRate` from their bomb loads, the light B-25
  // quicker to steer
  'b-17': { speed: .95, ...toughness('bomber'), firepower: 1.3, bombRate: 1 },
  'b-24': { speed: 1, ...toughness('bomber'), firepower: 1, bombRate: 1 },
  'b-25': { speed: 1.15, ...toughness('bomber'), firepower: 1.2, bombRate: .6 },
  // the RAF's rocket-firing strike fighter of Ratweek: quicker than the B-24, four cannon ahead, eight rockets
  beaufighter: { speed: 1.1, ...toughness('diveBomber'), firepower: 1.3, bombRate: .5 },
  // the RAF's special-duties bomber over Yugoslavia, against the B-24: slower (418 against 467 km/h), nine rifle-calibre
  // guns against ten heavy ones (an estimate), and a bigger load (5,900 against 3,600 kg)
  halifax: { speed: .9, ...toughness('bomber'), firepower: .5, bombRate: 1.6 },
  // the light bomber of the RAF and the Kingdom, against the B-24: slower (428 against 467 km/h), five or six
  // rifle-calibre guns against ten heavy ones (an estimate), and a load of 540 against 3,600 kg
  'blenheim-iv': { speed: .9, ...toughness('bomber'), firepower: .3, bombRate: .15 },
  partisanTank: { speed: 1.05, ...toughness('mediumTank'), firepower: 1.1, physical: modelStatistics.partisanTank },
  'stug-iii': { speed: .95, ...toughness('mediumTank'), firepower: 1.1, physical: modelStatistics['stug-iii'] },
  'm15-42': { speed: .9, ...toughness('mediumTank'), firepower: .8, physical: modelStatistics['m15-42'] },
  'panzer-iv': { speed: .9, ...toughness('heavyTank'), firepower: 1.3, physical: modelStatistics['panzer-iv'] },
  'somua-s35': { speed: .8, ...toughness('mediumTank'), firepower: .7, physical: modelStatistics['somua-s35'] },
}
