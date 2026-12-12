import {
  BufferGeometry, Float32BufferAttribute, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial,
} from 'three'

// Patterns use world coordinates so continuous surfaces do not show triangle seams.
const surfaceShader = `
  varying vec3 surfacePoint;
  float surfaceHash(vec3 p) {
    p = fract(p * .3183099 + vec3(.1,.17,.23)) * 17.;
    return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
  }
  float surfaceNoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f *= f * (3. - 2. * f);
    return mix(
      mix(mix(surfaceHash(i),surfaceHash(i+vec3(1,0,0)),f.x),mix(surfaceHash(i+vec3(0,1,0)),surfaceHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(surfaceHash(i+vec3(0,0,1)),surfaceHash(i+vec3(1,0,1)),f.x),mix(surfaceHash(i+vec3(0,1,1)),surfaceHash(i+1.),f.x),f.y),f.z);
  }
  float waterRipples(vec2 p) {
    float bend = surfaceNoise(vec3(p * .53, 2.)) * 7.;
    float swell = sin(dot(p, vec2(2.4, 6.1)) + bend);
    float ripple = sin(dot(p, vec2(12.5, -8.3)) + bend + swell*1.4);
    return .5 + .22*swell + .14*ripple + .095*sin(dot(p, vec2(27.2, 31.7)) + bend + ripple);
  }
  vec3 surfaceBump(vec3 viewPoint, vec3 n, float height) {
    vec3 dx = dFdx(viewPoint), dy = dFdy(viewPoint);
    vec3 r1 = cross(dy,n), r2 = cross(n,dx);
    float determinant = dot(dx,r1);
    vec3 gradient = sign(determinant)*(dFdx(height)*r1+dFdy(height)*r2);
    return normalize(abs(determinant)*n - gradient);
  }
`

function detailMaterial(roughness: number, metalness: number, color: string, bump = '') {
  const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness, metalness })
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 surfacePoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nsurfacePoint = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;',
    )
    shader.fragmentShader = surfaceShader + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + bump)
  }
  material.customProgramCacheKey = () => color
  return material
}

// The source stream stores sRGB colors and a highlight strength from the offline renderer.
export const finishes = [
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .81 }),
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .52, metalness: .10 }),
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .28, metalness: .30 }),
  new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }),
  detailMaterial(.59, 0, `
    vec3 p = surfacePoint;
    float warp = sin(p.z*4. + sin(p.x*1.3))*.65 + sin(p.x*5. + p.y*9.)*.12;
    float grain = sin(p.z*89. + p.y*96. + warp*5.)*.45 + sin(p.z*239. + p.y*167. + warp*2.)*.15;
    float growth = sin(p.z*30. + p.y*27. + warp*3.)*.5;
    diffuseColor.rgb *= 1. + grain*.13 + growth*.19 + (surfaceNoise(p*39.)-.5)*.10;
  `),
  detailMaterial(.24, .15, `
    vec3 p = surfacePoint;
    float waves = waterRipples(p.xz);
    float glint = smoothstep(.72,.91,waves);
    float depth = surfaceNoise(vec3(p.xz*.12, 2.));
    diffuseColor.rgb *= .78 + depth*.48 + waves*.09;
    diffuseColor.rgb += vec3(.022,.068,.074)*glint;
  `, `
    normal = surfaceBump(-vViewPosition, normal, waterRipples(surfacePoint.xz)*.035);
  `),
  detailMaterial(.94, 0, `
    vec3 p = surfacePoint;
    float strata = sin(p.y*97. + surfaceNoise(p*5.)*6.);
    float sediment = surfaceNoise(p*21.)*.65 + surfaceNoise(p*63.)*.35;
    diffuseColor.rgb *= .72 + strata*.065 + sediment*.5;
  `),
  detailMaterial(.34, .52, `
    vec3 p = surfacePoint;
    float folds = sin(p.x*81. + sin(p.y*54.)*2. + p.z*33.)*sin(p.y*61. + p.z*42.);
    diffuseColor.rgb *= .83 + folds*.12 + surfaceNoise(p*33.)*.26;
  `, `
    normal = surfaceBump(-vViewPosition, normal,
      sin(surfacePoint.x*81. + sin(surfacePoint.y*54.)*2. + surfacePoint.z*33.)*.004);
  `),
  detailMaterial(.47, .03, `
    vec3 p = surfacePoint;
    float chlorophyll = surfaceNoise(p*18.)*.66+surfaceNoise(p*55.)*.34;
    diffuseColor.rgb *= .82 + chlorophyll*.34;
    diffuseColor.rgb += vec3(.009,.016,.003);
  `),
  detailMaterial(.27, .31, `
    float traces = pow(.5+.5*sin((surfacePoint.y - surfacePoint.x*.32)*520.), 14.);
    traces *= 1. - smoothstep(.8, 2.1, fwidth((surfacePoint.y - surfacePoint.x*.32)*520.));
    diffuseColor.rgb += vec3(.066,.11,.16)*traces;
  `),
  detailMaterial(.91, 0, `
    vec3 p = surfacePoint;
    float plaster = surfaceNoise(p*5.)*.6+surfaceNoise(p*48.)*.4;
    diffuseColor.rgb *= .82 + plaster*.35;
  `),
]

export function buildWorldMesh(stream: Float32Array) {
  const geometry = new BufferGeometry()
  const positions = new Float32Array(stream.length * .3)
  const normals = new Float32Array(positions.length)
  const colors = new Float32Array(positions.length)
  const groups: number[][] = finishes.map(() => [])
  const color = new Color()
  for (let i = 0, j = 0; i < stream.length; i += 10, j += 3) {
    positions.set(stream.subarray(i, i + 3), j)
    normals.set(stream.subarray(i + 3, i + 6), j)
    color.setRGB(stream[i + 6], stream[i + 7], stream[i + 8], 'srgb').toArray(colors, j)
    const shine = stream[i + 9]
    const finish = shine >= 2 ? shine + 2 : shine < 0 ? 3 : shine > .65 ? 2 : shine > .36 ? 1 : 0
    groups[finish].push(i / 10)
  }
  let start = 0
  groups.forEach((group, materialIndex) => {
    if (group.length) geometry.addGroup(start, group.length, materialIndex)
    start += group.length
  })
  geometry.setIndex(groups.flat())
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()
  return geometry
}
