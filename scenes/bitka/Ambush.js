import { grenadeThrow } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import { duration } from './Battle.js'

export const ambush = {
  start: duration, enter: .65, throwAt: duration + .8,
  noticeAt: duration + .8,
  blastRadius: 3,
  release: duration + .8 + grenadeThrow.release,
  impact: duration + .8 + grenadeThrow.release + grenadeThrow.flight,
  reactAt: duration + .8 + grenadeThrow.release + grenadeThrow.flight + .2,
  fadeAt: duration + .8 + grenadeThrow.release + grenadeThrow.flight + .5,
  end: duration + .8 + grenadeThrow.release + grenadeThrow.flight + 1.1,
  x: -10.2, z: 35.65, hiddenX: -13.4,
  cover: { x: -13.2, z: 35.35, width: 5.4, height: 4.2 },
}

