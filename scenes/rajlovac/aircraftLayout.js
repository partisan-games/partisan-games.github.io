import { Box3 } from 'three'

// The map of the Geographic Institute of the JNA shows the planes in rows on the western part of the field, inside the
// arc of fortified positions (docs/ISTORIJA.md#rajlovac-1011-avgust-1943); rows are slightly uneven, places approximate.
export const parkedAircraft = [
  { kind: 'do17', x: -68, z: -48 },
  { kind: 'do17', x: -44, z: -52 },
  { kind: 'do17', x: -20, z: -47 },
  { kind: 'do17', x: 4, z: -51 },
  { kind: 'do17', x: -72, z: -14 },
  { kind: 'do17', x: -48, z: -18 },
  { kind: 'do17', x: -24, z: -13 },
  { kind: 'do17', x: 0, z: -17 },
  { kind: 'do17', x: -68, z: 20 },
  { kind: 'do17', x: -44, z: 16 },
  { kind: 'do17', x: -20, z: 21 },
  { kind: 'do17', x: 4, z: 17 },
  { kind: 'ju87', x: -62, z: 50 },
  { kind: 'ju87', x: -40, z: 54 },
  { kind: 'ju87', x: -18, z: 49 },
  { kind: 'storch', x: 2, z: 50 },
  { kind: 'storch', x: 24, z: -30 },
]

export function groundedAircraftOrigin(mesh, height) {
  return (mesh.position.y - new Box3().setFromObject(mesh).min.y) / height
}
