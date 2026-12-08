import { Box3 } from 'three'

export const parkedAircraft = [
  { kind: 'do17', x: -67, z: -65 },
  { kind: 'do17', x: -72, z: -35 },
  { kind: 'do17', x: -62, z: -5 },
  { kind: 'do17', x: -69, z: 25 },
  { kind: 'do17', x: -58, z: 55 },
  { kind: 'do17', x: -38, z: -75 },
  { kind: 'do17', x: -8, z: -70 },
  { kind: 'do17', x: 22, z: -77 },
  { kind: 'do17', x: 52, z: -69 },
  { kind: 'do17', x: -33, z: 56 },
  { kind: 'do17', x: -2, z: 62 },
  { kind: 'do17', x: 29, z: 61 },
  { kind: 'ju87', x: 49, z: -39 },
  { kind: 'ju87', x: 52, z: -9 },
  { kind: 'ju87', x: 47, z: 21 },
  { kind: 'storch', x: 52, z: 50 },
  { kind: 'storch', x: 66, z: 77 },
]

export function groundedAircraftOrigin(mesh, height) {
  return (mesh.position.y - new Box3().setFromObject(mesh).min.y) / height
}
