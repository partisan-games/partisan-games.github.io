/**
 * Real reference values of the infantry's guns, separate from game damage: the name, type, calibre and rounds as
 * written in Oružje NOB, and from the English Wikipedia infobox the cyclic rate of fire in rounds a minute
 * (`rate`, lowest and highest), the practical rate of a machine gun, the muzzle velocity in m/s and the effective
 * range in metres (`range`, lowest and highest). Sources and qualifications are in docs/STATISTIKE.md; a value the
 * sources lack is left out.
 */
export const weaponStatistics = {
  kar98k: { name: 'Karabiner 98', type: 'Puška', caliber: '7,92x57', rounds: '5', velocity: 760, range: [500, 500] },
  mauserM24: { name: 'Mauser M24', type: 'Puška', caliber: '8x57 IS', rounds: '5', velocity: 760, range: [500, 500] },
  berthier: { name: 'Berthier', type: 'Puška', caliber: '8x50R', rounds: '3/5', velocity: 701 },
  carcanoM91: { name: 'Carcano M1891', type: 'Puška', caliber: '6,5x52', rounds: '6', velocity: 730 },
  luger: { name: 'Luger Parabellum P-08', type: 'Pištolj', caliber: '9x19', rounds: '8', rate: [116, 116], velocity: 350,
    range: [50, 50] },
  mp40: { name: 'MP 40', type: 'Automat', caliber: '9x19', rounds: '32', rate: [500, 550], velocity: 400, range: [100, 200] },
  mab38: { name: 'Beretta MAB 38', type: 'Automat', caliber: '9x19', rounds: '30/40', rate: [600, 600], velocity: 420,
    range: [200, 200] },
  sten: { name: 'Sten Mk.II', type: 'Automat', caliber: '9x19', rounds: '32', rate: [500, 600], velocity: 365, range: [60, 60] },
  thompson: { name: 'Thompson M1928A1', type: 'Automat', caliber: '.45 ACP', rounds: '20/30/50', rate: [600, 725],
    velocity: 285, range: [150, 150] },
  ppsh41: { name: 'PPSh-41', type: 'Automat', caliber: '7,62x25', rounds: '35/71', rate: [1250, 1250], velocity: 488,
    range: [150, 200] },
  zb26: { name: 'ZB vz.26', type: 'Puškomitraljez', caliber: '8x57 IS', rounds: '20', rate: [500, 500], velocity: 764,
    range: [1000, 1000] },
  breda30: { name: 'Breda Modello 30', type: 'Puškomitraljez', caliber: '6,5x52', rounds: '20', rate: [500, 500],
    practicalRate: 150, velocity: 620, range: [1000, 1000] },
  mg34: { name: 'MG-34', type: 'Univerzalni mitraljez', caliber: '7,92x57', rounds: '50/75/250', rate: [800, 900],
    practicalRate: 150, velocity: 765 },
  mg42: { name: 'MG-42', type: 'Univerzalni mitraljez', caliber: '7,92x57', rounds: '50/250', rate: [1200, 1200],
    practicalRate: 153, velocity: 740 },
  flammenwerfer35: { name: 'Flammenwerfer 35', type: 'Plamenobacač', range: [25, 25] },
}
