/**
 * Every game on the home page, by the folder of its scene (scenes/): the year it is set in, its title and the subtitle under it,
 * in the order of the home page. The home page's cabinets and the catalogue's game names read them from here
 * (`npm run check` holds index.html to them).
 */
export const games = {
  ustanak: { year: '1941', title: '13 July Uprising', subtitle: 'Artillery Duel (2P)' },
  bunker: { year: '1941', title: 'Battle for Krupanj', subtitle: 'Destroy the Bunker' },
  '3d-tank': { year: '1941', title: 'Siege of Kraljevo', subtitle: 'Demolish Barricades' },
  'crveni-krst': { year: '1942', title: 'Breakout from Crveni Krst', subtitle: 'Escape Concentration Camp' },
  'franjo-kluz': { year: '1942', title: 'Franjo Kluz', subtitle: 'Fly to Partisans' },
  cannon: { year: '1943', title: 'Battle for Jablanica' },
  neretva: { year: '1943', title: 'Battle of the Neretva', subtitle: 'Defend the Wounded!' },
  'fps-airport': { year: '1943', title: 'Attack on Rajlovac Airfield' },
  camac: { year: '1944', title: 'Assault on Šolta', subtitle: 'Partisan Navy' },
  vis: { year: '1944', title: 'Partisan Squadron', subtitle: 'Reach the Island of Vis' },
  drvar: { year: '1944', title: 'Raid on Drvar', subtitle: 'Hold the Position' },
  ratweek: { year: '1944', title: 'Operation Ratweek', subtitle: 'Warplane' },
  otpisani: { year: '1944', title: 'Liberation of Belgrade', subtitle: 'Kill the Occupier!' },
  tenkici: { year: '1944–1945', title: 'Syrmian Front', subtitle: 'Tank Duel (2P)' },
  'to-trieste': { year: '1945', title: 'Trieste Operation', subtitle: 'To Trieste!' },
  bitka: { year: '1941', title: 'The Germans Advance', subtitle: 'Partisan Games promo' },
  locomotive: { year: '1942', title: 'Partisan Railway', subtitle: 'Locomotive' },
  'liberated-city': { year: '1942', title: 'Bihać Republic', subtitle: 'Liberated City Tour' },
}

/** The titles of the games of these scene folders, as one line. */
export const gameTitles = (...paths) => paths.map(path => {
  if (!games[path]) throw new Error(`Unknown game: ${path}`)
  return games[path].title
}).join(', ')
