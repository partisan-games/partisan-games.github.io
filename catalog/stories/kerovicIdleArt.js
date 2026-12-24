import { kerovicViews, kerovicUniformViews } from '/core/actor/soldiers/kerovicArt.js'

const idleFrame = {
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  bounds: [99, 28, 189, 208],
  standingPixels: 180, pixelsPerMetre: 100,
  clips: { idle: { row: 0, ms: [750, 750, 750, 750], loop: true } },
}

export const kerovicIdleViews = {
  side: {
    ...kerovicViews.side,
    clips: {
      walk: kerovicViews.side.clips.walk,
      run: kerovicViews.side.clips.run,
      aim: kerovicViews.side.clips.aim,
      attack: kerovicViews.side.clips.attack,
      hit: kerovicViews.side.clips.hit,
      dead: kerovicViews.side.clips.dead,
    },
    parts: [{ ...idleFrame, view: 'side', src: 'game-ready/vojnici/kerovic-idle-full-body/side.webp' }],
  },
  front: {
    ...kerovicViews.front,
    clips: {
      walk: kerovicViews.front.clips.walk,
      run: kerovicViews.front.clips.run,
      aim: kerovicViews.front.clips.aim,
      attack: kerovicViews.front.clips.attack,
      hit: kerovicViews.front.clips.hit,
      dead: kerovicViews.front.clips.dead,
    },
    parts: [{ ...idleFrame, view: 'front', src: 'game-ready/vojnici/kerovic-idle-full-body/front.webp' }],
  },
}

export const kerovicUniformIdleViews = {
  side: {
    ...kerovicUniformViews.side,
    clips: {
      walk: kerovicUniformViews.side.clips.walk,
      run: kerovicUniformViews.side.clips.run,
      aim: kerovicUniformViews.side.clips.aim,
      attack: kerovicUniformViews.side.clips.attack,
      hit: kerovicUniformViews.side.clips.hit,
      dead: kerovicUniformViews.side.clips.dead,
    },
    parts: [{ ...idleFrame, width: 320, view: 'side', src: 'game-ready/vojnici/kerovic-uniform-idle/side.webp' }],
  },
  front: {
    ...kerovicUniformViews.front,
    clips: {
      walk: kerovicUniformViews.front.clips.walk,
      run: kerovicUniformViews.front.clips.run,
      aim: kerovicUniformViews.front.clips.aim,
      attack: kerovicUniformViews.front.clips.attack,
      hit: kerovicUniformViews.front.clips.hit,
      dead: kerovicUniformViews.front.clips.dead,
    },
    parts: [{ ...idleFrame, width: 320, view: 'front', src: 'game-ready/vojnici/kerovic-uniform-idle/front.webp' }],
  },
}
