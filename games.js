/**
 * Every game on the home page, by the folder of its scene (scenes/): the year it is set in, its title, the subtitle under it
 * and `players: 2` for a game two can play,
 * in the order of the home page, by the year and month of its events (owner). The home page's cabinets and the catalogue's game names read them from here
 * (`npm run check` holds index.html to them).
 */
export const games = {
  uprising: { year: '1941', title: 'Uprising in Montenegro', subtitle: 'Artillery Duel', players: 2 },
  krupanj: { year: '1941', title: 'Battle for Krupanj', subtitle: 'Destroy the Bunker' },
  kraljevo: { year: '1941', title: 'Siege of Kraljevo', subtitle: 'Take the Town Square' },
  'crveni-krst': { year: '1942', title: 'Breakout from Crveni Krst', subtitle: 'Escape Concentration Camp' },
  'franjo-kluz': { year: '1942', title: 'Franjo Kluz', subtitle: 'Fly to Partisans' },
  ostrelj: { year: '1942', title: 'Partisan Railway', subtitle: 'Locomotive' },
  jablanica: { year: '1943', title: 'Battle for Jablanica', subtitle: 'Destroy the Fortress' },
  neretva: { year: '1943', title: 'Battle of the Neretva', subtitle: 'Defend the Wounded!' },
  rajlovac: { year: '1943', title: 'Attack on Rajlovac Airfield', subtitle: 'Destroy All Aircraft' },
  solta: { year: '1944', title: 'Assault on Šolta', subtitle: 'Reach Šolta Island' },
  drvar: { year: '1944', title: 'Raid on Drvar', subtitle: 'Hold the Position' },
  ratweek: { year: '1944', title: 'Operation Ratweek', subtitle: 'Bomb Enemy Targets' },
  vis: { year: '1944', title: 'Partisan Squadron', subtitle: 'Reach the Island of Vis', players: 2 },
  belgrade: { year: '1944', title: 'Liberation of Belgrade', subtitle: 'Kill the Occupier!' },
  'syrmian-front': { year: '1944', title: 'Syrmian Front', subtitle: 'Tank Duel', players: 2 },
  trieste: { year: '1945', title: 'Trieste Operation', subtitle: 'To Trieste!', players: 2 },
  bihac: { year: '1942', title: 'Bihać Republic', subtitle: 'Liberated City Tour' },
}

/** The titles of the games of these scene folders, as one line. */
export const gameTitles = (...paths) => paths.map(path => {
  if (!games[path]) throw new Error(`Unknown game: ${path}`)
  return games[path].title
}).join(', ')
