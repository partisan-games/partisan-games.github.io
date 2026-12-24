import { Color, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { groundTexture } from '/core3d/helpers.js'
import { groundLayers } from '/core3d/terrain/groundLayers.js'

/**
 * The ground of Potkozarje in June 1942, painted in one draw instead of trees, which cost too much (owner): on the
 * plain a patchwork of fields, `field` metres across and long, in blocks of `block` metres each laid its own way, ripe
 * and green wheat, young maize, meadows, mown hay and ploughed earth, hedges between them; the woods of Kozara from
 * `forest[0]` metres up, whole from `forest[1]`, their edge ragged, and groves on the plain where a noise of `grove`
 * metres rises over `groveOver`; bare rock where the slope leans past `rock`. The crops and the woods' bounds are
 * approximated, as no map of them is at hand.
 */
export const groundPaint = { field: [70, 240], block: 2500, forest: [185, 245], grove: 450, groveOver: .7, rock: [.13, .25] }

/** Puts each vertex's height on `geometry` as `elevation`, for the paint to read. */
export function withElevation(geometry) {
  const { position } = geometry.attributes
  const elevation = new Float32Array(position.count)
  for (let i = 0; i < position.count; i++) elevation[i] = position.getY(i)
  return geometry.setAttribute('elevation', new Float32BufferAttribute(elevation, 1))
}

const glsl = value => Number.isInteger(value) ? `${value}.` : `${value}`

/** Paint a strip in world coordinates directly on the terrain, including slopes and triangle edges. */
function paintStrip({ from, to, width, color }) {
  const dx = to.x - from.x, dz = to.z - from.z
  const length = Math.hypot(dx, dz)
  const { r, g, b } = new Color(color)
  return `{
    vec2 axis = vec2(${glsl(dx / length)}, ${glsl(dz / length)});
    vec2 offset = g - vec2(${glsl(from.x)}, ${glsl(from.z)});
    float along = dot(offset, axis);
    float across = dot(offset, vec2(-axis.y, axis.x));
    float edge = max(abs(across) - ${glsl(width / 2)}, max(-along, along - ${glsl(length)}));
    float feather = max(.25, fwidth(edge) * .5);
    ground = mix(ground, vec3(${glsl(r)}, ${glsl(g)}, ${glsl(b)}) * (.85 + .3 * lum),
      1. - smoothstep(-feather, feather, edge));
  }`
}

/** The material of the land, with roads and the runway painted over the fields and woods. */
export default function groundMaterial(repeat, strips) {
  const map = groundTexture({ file: 'terrain/meadow.webp', repeat })
  const rocks = groundTexture({ file: 'pixel-art/terrain/rocks.webp' }), earth = groundTexture({ file: 'terrain/dirt.webp' })
  const { field, block, forest, grove, groveOver, rock } = groundPaint
  return groundLayers(new MeshLambertMaterial({ map }), {
    key: `kozara-ground:${JSON.stringify(strips)}`,
    textures: { rockMap: rocks, earthMap: earth },
    attributes: { elevation: 'float' },
    fragment: `
      // a hash of a lattice point, kept small, as a sine of a large number loses its precision
      #define HASH(p) fract(sin(dot(mod(p, 289.), vec2(127.1, 311.7))) * 43758.5453)
      vec2 g = vGround;
      vec4 grain = texture2D(map, vMapUv);
      float lum = dot(grain.rgb, vec3(.333));
      // smooth noise of the ground, one feature about every unit
      #define NOISE(p) mix(mix(HASH(floor(p)), HASH(floor(p) + vec2(1., 0.)), smoothstep(0., 1., fract(p).x)), \\
        mix(HASH(floor(p) + vec2(0., 1.)), HASH(floor(p) + vec2(1., 1.)), smoothstep(0., 1., fract(p).x)), smoothstep(0., 1., fract(p).y))

      // the fields: each block of land laid its own way, cut in strips of fields
      vec2 blockCell = floor(g / ${glsl(block)});
      float turn = HASH(blockCell) * 3.1416;
      vec2 q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * g;
      vec2 size = vec2(${glsl(field[0])}, ${glsl(field[1])}) * (.7 + .6 * HASH(blockCell + 7.));
      vec2 cell = floor(q / size), inCell = fract(q / size);
      float pick = HASH(cell + blockCell * 13.);
      vec3 crop;
      if (pick < .22) crop = vec3(.80, .70, .40);        // ripe wheat
      else if (pick < .36) crop = vec3(.62, .64, .34);   // wheat still green
      else if (pick < .52) crop = vec3(.36, .50, .22);   // young maize
      else if (pick < .74) crop = vec3(.42, .56, .26);   // meadow
      else if (pick < .86) crop = vec3(.70, .66, .44);   // mown hay
      else crop = vec3(.50, .40, .29);                   // ploughed earth
      crop = mix(vec3(.49, .51, .30), crop, .78);
      crop *= .9 + .2 * HASH(cell + 3.);
      // rows along the field, and the grain of the meadow picture
      float row = q.x / size.x * 18.;
      float rows = 1. - .045 * (1. - smoothstep(.12, .48, fwidth(row))) * (1. - sin(row * 6.2832));
      vec3 fields = crop * rows * (.7 + .6 * lum);
      if (pick >= .86) fields = mix(fields, texture2D(earthMap, g / 7.).rgb * vec3(.95, .85, .72), .5);
      // hedges and balks between the fields
      vec2 toEdge = min(inCell, 1. - inCell) * size;
      float hedge = (1. - smoothstep(1., 3.5, min(toEdge.x, toEdge.y))) * step(.35, HASH(cell + 5.));
      fields = mix(fields, vec3(.20, .30, .13) * (.8 + .4 * lum), hedge);

      // the woods: Kozara's slopes, their edge ragged, and groves on the plain
      float ragged = (NOISE(g / 350.) - .5) * 70. + (NOISE(g / 60.) - .5) * 20.;
      float wooded = smoothstep(${glsl(forest[0])}, ${glsl(forest[1])}, vElevation + ragged);
      wooded = max(wooded, smoothstep(${glsl(groveOver)}, ${glsl(groveOver + .04)}, NOISE(g / ${glsl(grove)}) + (NOISE(g / 40.) - .5) * .08));
      // crowns in light and shade, and the darker and lighter stands of the wood
      float crowns = NOISE(g / 9.) * .6 + NOISE(g / 23.) * .4;
      vec3 woods = vec3(.15, .25, .10) * (.55 + .9 * crowns) * (.8 + .4 * NOISE(g / 400.));

      vec3 ground = mix(fields, woods, wooded);
      // bare rock where the slope is too steep for fields or trees
      float bare = smoothstep(${glsl(rock[0])}, ${glsl(rock[1])}, vSlope);
      ground = mix(ground, texture2D(rockMap, g / 25.).rgb * vec3(.75, .73, .68), bare);
      // the land a little lighter and darker in broad patches, as the soil and the light change
      ground *= .9 + .2 * NOISE(g / 1500.);
      ${strips.map(paintStrip).join('\n')}
      diffuseColor.rgb *= ground;`,
  })
}
