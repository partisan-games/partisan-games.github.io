/**
 * The paints of the armies' vehicles, in sRGB from 0 to 1, the values scripts/paint-vehicles.py paints models without
 * pictures in, with its sources: the colour a vehicle shows where its pictures are taken off.
 */
export const paints = {
  // German until February 1943, Dunkelgrau (RAL 7021)
  dunkelgrau: [.180, .196, .204],
  // German from February 1943, Dunkelgelb (RAL 7028), as model makers paint it
  dunkelgelb: [.71, .62, .43],
  // Soviet protective green
  green4BO: [.33, .36, .22],
  // American, also of the Partisans' Stuarts and the British Shermans
  oliveDrab: [.30, .31, .20],
  hungarianGreen: [.27, .30, .20],
  italianGreyGreen: [.38, .40, .33],
  // the Italian sand yellow the Germans led the Semovente M42 in
  italianSand: [.70, .60, .42],
  // the black of official cars before and during the war (owner)
  carBlack: [.2, .2, .2],
}
