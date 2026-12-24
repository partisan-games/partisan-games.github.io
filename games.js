/**
 * Every game on the home page, by the folder of its scene (scenes/): the year it is set in, its title, the subtitle under it,
 * its genre and `players: 2` for a game two can play,
 * in the order of the home page, by the year and month of its events (owner). The home page's cabinets and the catalogue's game names read them from here
 * (`npm run check` holds index.html to them).
 */
export const games = {
  uprising: { year: '1941', title: 'Uprising in Montenegro', subtitle: 'Artillery Duel', genre: 'Artillery Duel', players: 2 },
  krupanj: { year: '1941', title: 'Battle for Krupanj', subtitle: 'Destroy the Bunker', genre: 'Platformer' },
  kraljevo: { year: '1941', title: 'Siege of Kraljevo', subtitle: 'Take the Town Square', genre: 'Tank Combat' },
  'crveni-krst': { year: '1942', title: 'Breakout from Crveni Krst', subtitle: 'Escape Concentration Camp', genre: 'FPS' },
  'franjo-kluz': { year: '1942', title: 'Franjo Kluz', subtitle: 'Fly to Partisans', genre: 'Air Combat' },
  kozara: { year: '1942', title: 'First Partisan Wings', subtitle: 'Help Kozara', genre: 'Air Combat' },
  ostrelj: { year: '1942', title: 'Partisan Railway', subtitle: 'Defend the Train', genre: 'Rail Shooter' },
  bihac: { year: '1942', title: 'Bihać Republic', subtitle: 'Find the AVNOJ Hall', genre: 'Adventure' },
  jablanica: { year: '1943', title: 'Battle for Jablanica', subtitle: 'Destroy the Italian Garrison', genre: 'Artillery' },
  neretva: { year: '1943', title: 'Battle of the Neretva', subtitle: 'Defend the Wounded!', genre: 'Shooting Gallery' },
  rajlovac: { year: '1943', title: 'Attack on Rajlovac Airfield', subtitle: 'Destroy All Aircraft', genre: 'FPS' },
  dalmatia: { year: '1943', title: 'Race through Dalmatia', subtitle: 'Deliver the Warning', genre: 'Racing' },
  solta: { year: '1944', title: 'Assault on Šolta', subtitle: 'Reach Šolta Island', genre: "Shoot 'em up" },
  drvar: { year: '1944', title: 'Raid on Drvar', subtitle: 'Hold the Churchyard', genre: 'FPS' },
  ratweek: { year: '1944', title: 'Operation Ratweek', subtitle: 'Bomb Enemy Targets', genre: 'Air Combat' },
  vis: { year: '1944', title: 'Partisan Squadron', subtitle: 'Reach the Island of Vis', genre: 'Air Combat', players: 2 },
  belgrade: { year: '1944', title: 'Liberation of Belgrade', subtitle: 'Kill the Occupier!', genre: 'Shooting Gallery' },
  'syrmian-front': { year: '1944', title: 'Syrmian Front', subtitle: 'Tank Duel', genre: 'Tank Combat', players: 2 },
  trieste: { year: '1945', title: 'Trieste Operation', subtitle: 'Fight Your Way to Trieste', genre: "Shoot 'em up", players: 2 },
}

