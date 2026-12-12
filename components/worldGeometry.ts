import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type Point = readonly [number, number, number]
type Material = readonly [number, number, number, number]

const material = (hex: number, shine = .35): Material => [
  (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, shine,
]

const tau = Math.PI * 2

export const finishCode = { wood: 2, water: 3, rock: 4, foil: 5, leaf: 6, solar: 7, plaster: 8 } as const

function direction(u: Point, v: Point): Point {
  const x = u[1] * v[2] - u[2] * v[1]
  const y = u[2] * v[0] - u[0] * v[2]
  const z = u[0] * v[1] - u[1] * v[0]
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

function difference(a: Point, b: Point): Point {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

class Mesh {
  private vertices: number[] = []

  append(point: Point, normal: Point, color: Material) {
    this.vertices.push(...point, ...normal, ...color)
  }

  triangle(a: Point, b: Point, c: Point, color: Material, normals?: [Point, Point, Point]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    const length = Math.hypot(x, y, z)
    if (length < 1e-7) return
    const face: Point = [x / length, y / length, z / length]
    this.append(a, normals?.[0] ?? face, color)
    this.append(b, normals?.[1] ?? face, color)
    this.append(c, normals?.[2] ?? face, color)
  }

  quad(a: Point, b: Point, c: Point, d: Point, color: Material) {
    this.triangle(a, b, c, color)
    this.triangle(a, c, d, color)
  }

  box([x, y, z]: Point, [w, h, d]: Point, color: Material, angle = 0) {
    const cos = Math.cos(angle), sin = Math.sin(angle)
    const at = (u: number, v: number, depth: number): Point => {
      const a = u * w / 2, b = v * h / 2
      return [x + a * cos - b * sin, y + a * sin + b * cos, z + depth * d / 2]
    }
    const a = at(-1, -1, -1), b = at(1, -1, -1), c = at(1, 1, -1), d0 = at(-1, 1, -1)
    const e = at(-1, -1, 1), f = at(1, -1, 1), g = at(1, 1, 1), h0 = at(-1, 1, 1)
    this.quad(e, f, g, h0, color)
    this.quad(b, a, d0, c, color)
    this.quad(a, e, h0, d0, color)
    this.quad(f, b, c, g, color)
    this.quad(d0, h0, g, c, color)
    this.quad(a, b, f, e, color)
  }

  bevelBox([x, y, z]: Point, [w, h, d]: Point, color: Material, radius: number, angle = 0) {
    const geometry = new RoundedBoxGeometry(w, h, d, 2, radius)
    geometry.rotateZ(angle)
    geometry.translate(x, y, z)
    const positions = geometry.getAttribute('position')
    const normals = geometry.getAttribute('normal')
    for (let i = 0; i < positions.count; i++) {
      this.append(
        [positions.getX(i), positions.getY(i), positions.getZ(i)],
        [normals.getX(i), normals.getY(i), normals.getZ(i)],
        color,
      )
    }
    geometry.dispose()
  }

  rod(from: Point, to: Point, start: number, end: number, color: Material, sides = 20) {
    const [x, y, z] = to.map((value, index) => value - from[index])
    const length = Math.hypot(x, y, z)
    const axis = [x / length, y / length, z / length]
    const [u, v, w] = Math.abs(axis[1]) < .9 ? [axis[2], 0, -axis[0]] : [0, -axis[2], axis[1]]
    const norm = Math.hypot(u, v, w)
    const tangent = [u / norm, v / norm, w / norm]
    const cross = [axis[1] * tangent[2] - axis[2] * tangent[1],
      axis[2] * tangent[0] - axis[0] * tangent[2], axis[0] * tangent[1] - axis[1] * tangent[0]]
    const point = (center: Point, radius: number, index: number): Point => {
      const t = index * tau / sides
      return [
        center[0] + radius * (tangent[0] * Math.cos(t) + cross[0] * Math.sin(t)),
        center[1] + radius * (tangent[1] * Math.cos(t) + cross[1] * Math.sin(t)),
        center[2] + radius * (tangent[2] * Math.cos(t) + cross[2] * Math.sin(t)),
      ]
    }
    for (let i = 0; i < sides; i++) {
      const a = point(from, start, i), b = point(from, start, i + 1)
      const c = point(to, end, i + 1), d = point(to, end, i)
      const slope = (start - end) / length
      const normalAt = (index: number): Point => {
        const radial = point([0, 0, 0], 1, index)
        const scale = Math.hypot(1, slope)
        return [(radial[0] + slope * axis[0]) / scale, (radial[1] + slope * axis[1]) / scale, (radial[2] + slope * axis[2]) / scale]
      }
      const n0 = normalAt(i), n1 = normalAt(i + 1)
      this.triangle(a, b, c, color, [n0, n1, n1])
      this.triangle(a, c, d, color, [n0, n1, n0])
      this.triangle(from, b, a, color)
      this.triangle(to, d, c, color)
    }
  }

  surface(rows: number, columns: number, at: (u: number, v: number) => Point, color: Material | ((u: number, v: number) => Material)) {
    const grid = Array.from({ length: rows + 1 }, (_, row) =>
      Array.from({ length: columns + 1 }, (_, column) => at(row / rows, column / columns)),
    )
    const normals = grid.map((row, r) => row.map((_, col) => {
      const sampledRow = Math.max(1, Math.min(rows - 1, r))
      return direction(
        difference(grid[Math.min(rows, r + 1)][col], grid[Math.max(0, r - 1)][col]),
        difference(grid[sampledRow][Math.min(columns, col + 1)], grid[sampledRow][Math.max(0, col - 1)]),
      )
    }))
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        const finish = typeof color === 'function' ? color(row / rows, col / columns) : color
        const [a, b, c, d] = [grid[row][col], grid[row + 1][col], grid[row + 1][col + 1], grid[row][col + 1]]
        const [na, nb, nc, nd] = [normals[row][col], normals[row + 1][col], normals[row + 1][col + 1], normals[row][col + 1]]
        this.triangle(a, b, c, finish, [na, nb, nc])
        this.triangle(a, c, d, finish, [na, nc, nd])
      }
    }
  }

  data() { return new Float32Array(this.vertices) }
}

function workshop(mesh: Mesh) {
  const enamel = material(0xfb8b32, .5)
  const lightEnamel = material(0xfeb85a, .48)
  const rubber = material(0x252a2c, .12)
  const ridge = material(0x394247, .23)
  const steel = material(0xaabac0, .95)
  const bit = material(0xd4d7cb, .94)
  const amber = material(0xffca70, .6)
  const motor = (left: number, right: number, from: number, to: number, color: Material, sides?: number) =>
    mesh.rod([left, .42, 0], [right, .42, 0], from, to, color, sides)

  // Motor housing, speed collar, chuck and stepped drill bit.
  motor(-1.34, -1.18, .29, .39, rubber)
  motor(-1.18, -1.09, .39, .47, enamel)
  motor(-1.09, .18, .47, .42, enamel)
  motor(.18, .32, .42, .34, lightEnamel)
  motor(.32, .49, .35, .35, rubber)
  motor(.49, .65, .32, .30, steel)
  motor(.65, .91, .29, .20, ridge, 12)
  motor(.91, 1, .20, .14, rubber)
  motor(.99, 1.84, .069, .055, steel, 12)
  motor(1.84, 1.99, .055, 0, bit, 12)
  for (let channel = 0; channel < 2; channel++) {
    mesh.surface(38, 3, (u, v) => {
      const angle = u * tau * 3 + channel * Math.PI + v * .65
      return [1.08 + .76 * u, .42 + Math.cos(angle) * .084, Math.sin(angle) * .084]
    }, bit)
  }
  for (let i = 0; i < 14; i++) {
    const angle = i * tau / 14
    const y = .42 + Math.cos(angle) * .345, z = Math.sin(angle) * .345
    mesh.rod([.33, y, z], [.47, y, z], .022, .022, ridge, 6)
  }
  mesh.bevelBox([-.62, -.17, 0], [.43, 1.13, .46], rubber, .105, -.22)
  mesh.bevelBox([-.63, -.3, 0], [.28, .78, .48], enamel, .065, -.22)
  mesh.box([-.32, .03, 0], [.24, .24, .28], rubber, -.18)
  mesh.box([-.16, .17, 0], [.11, .076, .18], amber)
  mesh.bevelBox([-.79, -.82, 0], [1.24, .17, .72], lightEnamel, .06)
  mesh.bevelBox([-.81, -.98, 0], [1.35, .23, .78], rubber, .079)
  mesh.box([-.82, -1.12, 0], [1.28, .08, .73], ridge)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      mesh.box([-1.06 + i * .081, .49, side * (.456 - i * .004)], [.041, .24, .024], rubber, -.27)
    }
    mesh.box([-.53, .43, side * .446], [.32, .15, .032], lightEnamel)
    mesh.box([-.9, -.96, side * .398], [.55, .079, .018], enamel)
  }
}

function greenhouse(mesh: Mesh | null, foliage = mesh) {
  const porcelain = material(0xd5ebe1, .45)
  const rim = material(0xf1efe0, .6)
  const reservoir = material(0x2a857d, .55)
  const water = material(0x76dacf, .95)
  const rubber = material(0x244337, .2)
  const leaves = [
    [material(0x3b8043, finishCode.leaf), material(0x8bc15d, finishCode.leaf)],
    [material(0x2f6c4d, finishCode.leaf), material(0x8fc65f, finishCode.leaf)],
    [material(0x579848, finishCode.leaf), material(0xb1d480, finishCode.leaf)],
  ]

  mesh?.bevelBox([0, -.68, 0], [3.68, .32, 1.46], reservoir, .065)
  mesh?.box([0, -.87, 0], [3.48, .07, 1.33], rubber)
  mesh?.bevelBox([0, -.46, 0], [3.75, .17, 1.55], porcelain, .049)
  for (const side of [-1, 1]) {
    mesh?.box([0, -.36, .73 * side], [3.78, .07, .09], rim)
    mesh?.box([0, -.67, .735 * side], [2.77, .085, .014], water)
  }
  mesh?.box([1.75, -.37, 0], [.15, .09, 1.4], rim)
  mesh?.box([-1.75, -.37, 0], [.15, .09, 1.4], rim)
  mesh?.box([1.48, -.53, .72], [.26, .18, .14], rubber)
  mesh?.box([1.48, -.53, .8], [.1, .055, .018], water)

  for (const [plant, x] of [-1.12, 0, 1.12].entries()) {
    const z = plant === 1 ? -.06 : .13
    mesh?.rod([x, -.42, z], [x, -.29, z], .23, .29, rubber)
    mesh?.rod([x, -.29, z], [x, -.27, z], .3, .29, reservoir)
    if (!foliage) continue
    for (let layer = 0; layer < 3; layer++) {
      for (let index = 0; index < 7; index++) {
        const angle = index * tau / 7 + plant * .6 + layer * .78
        const reach = .79 - layer * .15 + .13 * Math.sin(index * 2.7 + plant)
        const height = .68 + layer * .23 + .13 * Math.sin(index + plant)
        const directionX = Math.cos(angle), directionZ = Math.sin(angle)
        const at = (u: number, v: number): Point => {
          const wave = Math.sin(Math.PI * u)
          const width = wave * (.20 - .025 * layer) * (1 + .14 * Math.sin(u * 35 + index))
          const shift = (v * 2 - 1) * width
          const rise = height * Math.sin(u * 1.85) - .33 * u * u
          const midrib = .09 * wave * (1 - Math.abs(v * 2 - 1))
          return [x + reach * u * directionX - shift * directionZ,
            -.28 + rise + midrib + .025 * Math.sin(20 * u + v * 7) * wave,
            z + reach * u * directionZ + shift * directionX]
        }
        const palette = leaves[(index + layer + plant) % leaves.length]
        foliage.surface(15, 6, at, (_, v) => v < .5 ? palette[0] : palette[1])
        for (let rib = 1; rib < 8; rib++) {
          const u = rib / 9
          foliage.rod(at(u, .5), at(u + .07, (rib % 2) * .8 + .1), .004, .0012, palette[1], 4)
        }
      }
    }
  }
}

function orbit(mesh: Mesh) {
  const frame = material(0xcbdbe7, .83)
  const panelFrame = material(0x566889, .6)
  const dark = material(0x26354c, .35)
  const gold = material(0xd49e47, finishCode.foil)
  const foil = material(0xffd478, finishCode.foil)
  const solar = [material(0x284da5, finishCode.solar), material(0x3b68c1, finishCode.solar), material(0x3653aa, finishCode.solar)]
  mesh.bevelBox([0, 0, 0], [.89, .9, .76], gold, .04)
  for (const side of [-1, 1]) {
    mesh.box([0, side * .46, 0], [.98, .086, .85], frame)
    for (const x of [-.43, .43]) {
      mesh.box([x, 0, side * .39], [.052, .96, .045], frame)
    }
    mesh.box([side * .51, .03, 0], [.23, .11, .2], frame)
    mesh.box([side * 1.32, .05, 0], [1.45, .69, .075], panelFrame)
    for (let col = 0; col < 8; col++) {
      for (let row = 0; row < 4; row++) {
        const x = side * (.693 + col * .18)
        const y = -.2 + row * .167
        const cell = solar[(col * 3 + row * 5 + side + 1) % solar.length]
        mesh.box([x, y, .045], [.161, .145, .018], cell)
        mesh.box([x, y, -.042], [.161, .145, .012], cell)
      }
    }
    for (let row = 0; row < 6; row++) {
      mesh.box([0, -.32 + row * .12, .387 * side], [.73, .026, .02], row % 2 ? foil : gold)
    }
  }
  mesh.rod([0, .14, .33], [0, .24, .65], .17, .14, dark)
  mesh.surface(9, 26, (r, v) => {
    const theta = v * tau
    return [.4 * r * Math.cos(theta), .28 + .4 * r * Math.sin(theta), .63 + .23 * r * r]
  }, frame)
  mesh.rod([0, .28, .64], [0, .28, .99], .029, .021, foil)
  mesh.rod([.31, .37, -.12], [.66, 1.04, -.15], .026, .009, frame)
  mesh.rod([-.26, -.36, .17], [-.57, -.91, .39], .023, .008, frame)
  mesh.rod([0, -.51, 0], [0, -.68, 0], .19, .25, dark, 14)
}

function voyage(mesh: Mesh) {
  const timber = material(0x8e4b38, .34)
  const oak = material(0xc48254, .43)
  const edge = material(0xe4b77b, .47)
  const rigging = material(0xe0c998, .22)
  const linen = [material(0xead3ab, .28), material(0xffe8bb, .27), material(0xeab485, .32)]
  const hull = (u: number, v: number): Point => {
    const crest = Math.min(1, Math.sin(Math.PI * u) * 1.35)
    const ends = .43 * Math.pow(Math.abs(2 * u - 1), 5)
    const angle = Math.PI * v
    return [(u - .5) * 3.84, -.43 + ends - Math.sin(angle) * .40 * crest, Math.cos(angle) * .55 * crest]
  }
  mesh.surface(24, 14, hull, (_, v) => Math.floor(v * 12) % 3 === 0 ? oak : timber)
  mesh.surface(24, 4, (u, v) => {
    const a = hull(u, 0), b = hull(u, 1)
    return [a[0], a[1] - .014, a[2] + (b[2] - a[2]) * v]
  }, oak)
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 24; i++) mesh.rod(hull(i / 24, side), hull((i + 1) / 24, side), .038, .038, edge, 8)
  }
  for (let i = 0; i < 6; i++) {
    mesh.box([-.95 + i * .36, -.416, 0], [.078, .042, .98], timber)
  }
  const foot: Point = [-.22, -.44, -.02]
  const top: Point = [-.36, 1.27, -.02]
  mesh.rod(foot, top, .063, .039, timber)
  mesh.rod([-1.29, .95, 0], [.78, 1.0, 0], .035, .029, oak)
  mesh.rod([-1.55, -.33, 0], top, .011, .011, rigging, 7)
  mesh.rod([1.74, -.22, 0], top, .011, .011, rigging, 7)
  mesh.surface(24, 18, (u, v) => {
    const spread = 1 - .10 * u
    return [(-1.29 + v * 2.07) * spread + u * .15, .97 - u * 1.07 + .14 * u * Math.abs(v * 2 - 1),
      Math.sin(v * Math.PI) * (.13 + .61 * Math.sin(u * Math.PI * .84))]
  }, (_, v) => v > .39 && v < .61 ? linen[2] : linen[Math.floor(v * 18) % 2])
  mesh.triangle([-1.35, .69, .05], [-1.67, -.12, .08], [-.96, -.13, .33], linen[0])
  mesh.triangle([-.36, 1.24, 0], [.08, 1.2, .1], [-.36, 1.06, 0], linen[2])
}

export const projectsWithScenes = {
  tradesman: workshop,
  'smart-hydro': greenhouse,
  'smart-x': orbit,
  odyssey: voyage,
}

export type SceneId = keyof typeof projectsWithScenes

export function isSceneId(id: string): id is SceneId {
  return Object.hasOwn(projectsWithScenes, id)
}

export function makeProjectModel(id: SceneId) {
  const mesh = new Mesh()
  projectsWithScenes[id](mesh)
  return mesh.data()
}

function placed(target: Mesh, subject: (mesh: Mesh) => void, [tx,ty,tz]: Point, scale: number, yaw = 0, roll = 0) {
  const m = new Mesh()
  subject(m)
  const v = m.data()
  const c = Math.cos(yaw), s = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll)
  const rotate = (i: number): Point => {
    const x = v[i] * c + v[i + 2] * s
    const z = -v[i] * s + v[i + 2] * c
    return [x * cr - v[i + 1] * sr, x * sr + v[i + 1] * cr, z]
  }
  for (let i = 0; i < v.length; i += 10) {
    const [x, y, z] = rotate(i)
    target.append([tx + x * scale, ty + y * scale, tz + z * scale], rotate(i + 3), [v[i + 6], v[i + 7], v[i + 8], v[i + 9]])
  }
}

const sphere = (m: Mesh, [x,y,z]: Point, [rx,ry,rz]: Point, color: Material) =>
  m.surface(24,48,(u,v) => {
    const a=u*Math.PI,b=v*tau
    return [x+rx*Math.sin(a)*Math.cos(b),y+ry*Math.cos(a),z+rz*Math.sin(a)*Math.sin(b)]
  },color)

function studioWorkshop(m: Mesh, moving = m) {
  const amber=material(0xf3973d,.55), cream=material(0xfce1ac,.42), steel=material(0x91b6bd,.87),
    teal=material(0x20585b,.45), deep=material(0x15393d,.4), burnt=material(0xc9562c,.5), wood=material(0xbf7040,finishCode.wood)
  m.box([0,-2.78,0],[40,.36,38],material(0x8f674e,finishCode.plaster))
  m.box([0,1,-4.65],[55,10,.20],material(0x966b50,finishCode.plaster))
  m.box([0,-2.38,-4.47],[25,.22,.12],material(0x7f4743,.32))
  for(const x of [-8,-5.20,-2.54,5.7,8]) m.box([x,1,-4.49],[.11,7.4,.12],material(0x9d5c49,.31))
  m.box([-6.19,.20,-4.46],[2.26,2.80,.13],material(0x473d43,.35))
  m.box([-6.19,.24,-4.35],[2.08,2.58,.12],material(0xf7ab82,.54))
  for(const x of [-6.76,-5.62]) m.box([x,.24,-4.24],[.072,2.61,.18],material(0x69505a,.44))
  m.box([-6.19,.24,-4.23],[2.25,.075,.19],material(0x69505a,.44))
  m.box([0,-.1,-3.15],[11.8,5.6,.24],material(0x986548,finishCode.plaster))
  m.box([-.5,.63,-2.96],[7.3,3.05,.25],teal)
  for(let i=0;i<32;i++) for(let j=0;j<13;j++) {
    m.rod([-4.03+i*.225,-.72+j*.222,-2.81],[-4.03+i*.225,-.72+j*.222,-2.823],.029,.029,deep,7)
  }
  m.box([0,-.94,-.35],[8.85,.35,3.58],wood)
  for (let i = 0; i < 6; i++) {
    const plank = material([0xbf8c58, 0xd4a16c, 0xc8945f][i % 3], finishCode.wood)
    m.bevelBox([0, -.735, 1.2 - i * .602], [8.91, .071, .598], plank, .012)
  }
  for(const x of [-3.94,3.94]) for(const z of [-1.8,1.18]) {
    m.box([x,-1.93,z],[.28,1.57,.28],deep)
    m.box([x,-2.64,z],[.37,.12,.37],teal)
  }
  m.box([2.63,-1.82,-.42],[2.47,1.54,2.62],teal)
  for(let i=0;i<3;i++) {
    m.box([2.63,-1.27-i*.48,.92],[2.31,.41,.17],i===1?deep:teal)
    m.box([2.63,-1.25-i*.48,1.04],[.89,.064,.13],steel)
  }
  placed(m, workshop, [-1.28,.25,.38], .83, -.31, .04)
  for (let i = 0; i < 9; i++) {
    m.box([-4.82 - i * .16, -.22, -3.33 - i * .05], [.11, 4.9 - i * .14, .31], wood, .16 + i * .014)
  }
  for (const x of [-3.47, 3.22]) {
    m.rod([x, -.697, 1.2], [x, -.68, 1.2], .051, .051, steel, 12)
  }
  // Open clipboard, measuring tape and wrench on the bench.
  m.box([2.62,-.663,1.04],[.7,.064,.85],burnt,.03)
  m.box([2.62,-.621,1.04],[.65,.026,.79],cream,.03)
  for(let i=0;i<6;i++) m.box([2.62,-.602,.75+i*.09],[.42,.004,.012],wood)
  m.box([2.62,-.585,.66],[.19,.045,.075],steel)
  m.rod([.32,-.60,-1.34],[.32,-.29,-1.34],.32,.32,amber,30)
  m.rod([.34,-.277,-1.34],[.34,-.266,-1.34],.23,.23,deep,30)
  moving.rod([.62,-.59,-1.32],[1.35,-.59,-.87],.038,.038,amber)
  for(const x of [-3.44,-2.71,-1.98]) {
    m.rod([x,.54,-2.73],[x+.15,1.27,-2.70],.088,.098,steel)
    m.rod([x+.15,1.25,-2.70],[x+.30,1.66,-2.69],.126,.126,x>-2.2?amber:deep)
    m.rod([x-.09,.57,-2.71],[x+.1,.5,-2.71],.074,.074,steel,10)
  }
  m.bevelBox([3.14,-.27,-1.03],[1.55,.79,1.25],burnt,.075)
  m.bevelBox([3.14,.157,-1.03],[1.58,.11,1.29],amber,.043)
  m.rod([2.79,.235,-1.03],[3.49,.235,-1.03],.06,.06,deep)
  m.bevelBox([3.13,-.147,-.38],[.29,.24,.11],steel,.025)
  for (const [x, z] of [[-.58,-.89],[-.75,-1.05],[-1,-1.26]]) {
    m.rod([x,-.696,z], [x,-.607,z], .053, .053, steel, 6)
    m.rod([x,-.607,z], [x,-.594,z], .026, .026, deep, 10)
  }
  m.rod([3.95,-.72,-2.18],[3.95,2.15,-2.18],.061,.055,deep)
  m.rod([3.95,2.15,-2.18],[2.55,2.15,-1.55],.052,.056,deep)
  m.rod([2.55,1.83,-1.55],[2.55,2.36,-1.55],.64,.18,amber,42)
  m.rod([2.55,1.809,-1.55],[2.55,1.824,-1.55],.56,.56,material(0xffe5a8,-1),42)
}

function studioGreenhouse(m: Mesh, moving = m) {
  const mint=material(0x77e4ad,.38), dark=material(0x116a62,.48), floor=material(0x2e6760,finishCode.plaster),
    white=material(0xd3e1d5,.62), magenta=material(0xe66bc5,.4), light=material(0xa4ffed,-1)
  m.box([0,-2.68,-.4],[25,.3,19],floor)
  m.box([0,.58,-4.6],[25,7,.18],material(0x15586c,.32))
  for (const x of [-9,-6,6,9]) {
    m.box([x,.15,-4.46],[2.86,5.4,.08],material(0x28594e,.53))
    m.box([x-1.48,.15,-4.38],[.065,5.51,.11],material(0x43898f,.38))
  }
  m.box([0,-1.72,-4.35],[24,.07,.12],material(0x539b9b,.38))
  m.box([0,.05,-3.55],[12.2,5.5,.24],material(0x10575d,.42))
  for(let i=0;i<10;i++) {
    m.box([-5.85+i*1.29,.1,-3.38],[1.17,5.16,.066],material(i%2?0x1c9990:0x1b8889,.5))
    m.box([-5.85+i*1.29+.62,.05,-3.30],[.075,5.45,.13],white)
  }
  for(const y of [-1.85,-.05,1.77]) m.box([0,y,-3.27],[12,.09,.23],white)
  for(const z of [-2.30,-.14,2.04]) {
    m.rod([-4.4,-2.47,z],[-4.4,2.44,z],.075,.075,white)
    m.rod([4.4,-2.47,z],[4.4,2.44,z],.075,.075,white)
    m.rod([-4.4,2.43,z],[0,3.19,z],.062,.062,white)
    m.rod([0,3.19,z],[4.4,2.43,z],.062,.062,white)
  }
  for(const x of [-3.8,3.8]) m.box([x,2.36,-.25],[.115,.14,4.9],white)
  for(const z of [-1.82,.54]) {
    m.box([0,2.16,z],[6.9,.18,.45],dark)
    m.box([0,2.057,z],[6.67,.025,.31],z<0?material(0xe6a1f7,-1):light)
    for(const x of [-2.7,2.7]) m.rod([x,2.18,z],[x,2.55,z],.022,.022,white,8)
  }
  for(const [z,y,f] of [[-1.83,.28,.92],[.19,-.35,1.12],[2.06,-.94,.95]]) {
    placed(m, tray => greenhouse(tray, null), [-.53,y,z], f)
    placed(moving, leaves => greenhouse(null, leaves), [-.53,y,z], f)
    for(const x of [-2.03,.99]) m.box([x,(-2.51+y-.83*f)/2,z],[.17,y-.83*f+2.51,.19],dark)
    m.box([-.53,y-.90*f,z],[3.47*f,.11,1.36*f],dark)
  }
  m.rod([2.96,-2.49,.76],[2.96,-.89,.76],.49,.49,mint,44)
  m.rod([2.96,-.9,.76],[2.96,-.73,.76],.52,.45,white,44)
  m.rod([2.96,-.74,.76],[2.96,-.57,.76],.18,.16,dark,16)
  m.rod([2.96,-.57,.76],[2.96,-.57,-1.82],.043,.043,white,12)
  m.rod([2.96,-.57,-1.82],[1.25,-.57,-1.82],.043,.043,white,12)
  m.bevelBox([3.58,-1.36,.50],[.45,.65,.31],magenta,.04)
  m.box([3.58,-1.26,.667],[.30,.19,.022],dark)
  m.box([3.58,-1.26,.68],[.26,.13,.008],light)
  for (const x of [3.46, 3.58, 3.70]) {
    m.rod([x,-1.52,.657],[x,-1.52,.69],.028,.028,white,12)
  }
  m.rod([3.57,-1.69,.49],[3.57,-2.16,.49],.024,.024,dark,12)
  m.rod([3.57,-2.16,.49],[3.06,-2.16,.61],.024,.024,dark,12)
  for(let j=0;j<6;j++) m.box([0,-2.51,-2.6+j*.91],[9.1,.012,.02],material(0x66b7af,.4))
}

const orbitalPoint = (t: number, radius: number, tilt: number, lift: number, depth: number): Point =>
  [Math.cos(t)*radius, lift+Math.sin(t)*radius*Math.sin(tilt), depth+Math.sin(t)*radius*Math.cos(tilt)]

function studioOrbit(m: Mesh) {
  const glow=material(0x3de5ff,-1), iris=material(0xa788ff,-1), gold=material(0xffbf6a,.72), deep=material(0x426aea,.72)
  placed(m,orbit,[.05,.43,1.06],1.14,-.26,.34)
  placed(m,orbit,[3.42,1.31,-2.14],.31,.46,-.25)
  for(let i=0;i<101;i++) {
    const t=i*tau/100
    if(i%3!==2) m.rod(orbitalPoint(t,4.5,.68,-.95,-1),orbitalPoint(t+.045,4.5,.68,-.95,-1),.012,.012,glow,5)
    m.rod(orbitalPoint(t,5.88,.43,-.77,-1.3),orbitalPoint(t+tau/100,5.88,.43,-.77,-1.3),.009,.009,iris,5)
  }
  for(const [x,y,z] of [[-3.35,-.23,.2],[2.8,1.3,-2],[-1.9,1.52,-4],[3.6,-1.65,2.35]]) {
    sphere(m,[x,y,z],[.065,.065,.065],glow)
  }
  m.rod([-3.52,-1.4,.93],[-3.08,-.98,.63],.13,.11,gold,16)
  m.box([-3.5,-1.36,.96],[.66,.23,.06],deep,.37)
}

function island(m: Mesh, cx: number, cz: number, radius: number, phase: number) {
  const layers = [material(0x087d89,.39),material(0x1fb4ad,.42),material(0x62ddc5,.42),material(0xdac29a,finishCode.rock),material(0xab9a66,finishCode.rock),material(0x6d895a,finishCode.rock)]
  const span = [1.32,1.20,1.09,1,.79,.52,.02]
  const height = [-.48,-.4,-.32,-.2,.07,.3,.4]
  const pt=(ring:number,a:number):Point=>{
    const w=radius*span[ring]*(1+.13*Math.sin(3*a+phase)+.1*Math.cos(5*a+phase)+.04*Math.sin(9*a))
    const relief = ring < 3 || ring === span.length - 1 ? 0 :
      (.04 * Math.sin(a * 7 + phase) + .028 * Math.cos(a * 17) + .012 * Math.sin(a * 43)) * span[ring]
    return [cx + Math.cos(a) * w, height[ring] + relief, cz + Math.sin(a) * w * .7]
  }
  for(let ring=0;ring<span.length-1;ring++) for(let j=0;j<76;j++) {
    const t=j*tau/76,b=(j+1)*tau/76
    m.quad(pt(ring,t),pt(ring,b),pt(ring+1,b),pt(ring+1,t),layers[ring])
  }
}

function studioVoyage(m: Mesh, moving = m) {
  const aqua=material(0x168da6,finishCode.water), paper=material(0xffefd1,finishCode.plaster), peach=material(0xf69866,.5), blue=material(0x155caa,.55), red=material(0xe75040,.52)
  m.box([0,-.55,-2],[150,.23,150],aqua)
  island(m,-3.22,-1.56,2.18,1.3)
  island(m,2.83,-2.05,1.80,.7)
  island(m,4.08,2.7,1.49,.4)
  placed(moving,voyage,[-.17,-.08,1.34],.56,.39,.035)
  for(const [x,y,z,w,h] of [[-3.85,.30,-1.86,.5,.6],[-3.24,.255,-1.17,.47,.46],[-2.76,.18,-1.88,.53,.59],[-3.43,.24,-2.4,.68,.55],[2.67,.34,-2.11,.54,.69],[3.29,.24,-1.73,.6,.43],[3.40,.14,-2.51,.55,.36]]) {
    m.bevelBox([x,y+h/2,z],[w,h,w*.78],paper,.026)
    m.box([x,y+h+.03,z],[w*1.07,.08,w*.82],x>0?blue:peach)
    m.box([x,y+h*.36,z+w*.395],[w*.18,h*.36,.027],blue)
    m.box([x+w*.26,y+h*.69,z+w*.395],[w*.14,h*.15,.023],blue)
  }
  for (const [x, z] of [[-4.5,-1.88],[-2.29,-1.2],[1.7,-1.97],[2.12,-2.72],[3.46,2.81],[4.5,2.32]]) {
    for (let i = 0; i < 3; i++) {
      const radius = .13 + i * .042
      sphere(m, [x + i * .18, -.16 + i * .045, z + .13 * Math.sin(i)], [radius, radius * .56, radius * .85],
        material(i % 2 ? 0xb39b72 : 0xd3c3a5, finishCode.rock))
    }
  }
  for (const [x,y,z] of [[-4.29,.18,-1.44],[-2.56,.15,-1.05],[-3.62,.28,-2.48],[2.25,.16,-2.25],[3.53,.03,2.18],[4.22,.22,2.71]]) {
    m.rod([x,y,z],[x,y+.46,z],.05,.032,material(0xae754d,.26),10)
    sphere(m,[x,y+.43,z],[.225,.17,.21],material(0x3d8d65,.3))
    sphere(m,[x+.12,y+.49,z+.07],[.155,.14,.14],material(0x78b46d,.3))
  }
  m.rod([3.82,.19,2.6],[3.82,1.12,2.6],.19,.109,paper,24)
  m.rod([3.82,.52,2.6],[3.82,.70,2.6],.157,.143,red,24)
  m.rod([3.82,.90,2.6],[3.82,1.05,2.6],.13,.12,red,24)
  m.rod([3.82,1.13,2.6],[3.82,1.35,2.6],.19,0,blue,24)
  for(let i=0;i<45;i++) {
    const a=i/45,b=a+.011
    const p=(t:number):Point=>[-3.70+t*7.59,-.409,1.12+.91*Math.sin(t*tau-.9)]
    m.rod(p(a),p(b),.024,.024,material(0xffe694,-1),6)
  }
  for(const [x,z] of [[-3.72,.28],[.13,1.84],[3.86,.99]]) {
    m.rod([x,-.404,z],[x,-.365,z],.14,.14,red,20)
    m.rod([x,-.365,z],[x,-.349,z],.079,.079,paper,20)
  }
  // Sea foam follows the wake and soft swells near the coast.
  for(let j=0;j<13;j++) {
    const x=-1.04-j*.22,z=1.64+j*.084,r=.14+j*.022
    moving.rod([x,-.423,z],[x-.112,-.423,z+r],.011,.011,material(0xc1ffde,-.3),5)
  }
}

export function makeDiorama(id: SceneId) {
  const mesh=new Mesh()
  const environments={tradesman:studioWorkshop,'smart-hydro':studioGreenhouse,'smart-x':studioOrbit,odyssey:studioVoyage}
  environments[id](mesh)
  return mesh.data()
}

/** Keep the original diorama layout, with only the scroll-driven props separated. */
export function makeLiveDiorama(id: SceneId) {
  const scenery = new Mesh()
  const moving = new Mesh()
  const environments = { tradesman: studioWorkshop, 'smart-hydro': studioGreenhouse, 'smart-x': studioOrbit, odyssey: studioVoyage }
  environments[id](scenery, moving)
  return { scenery: scenery.data(), moving: moving.data() }
}
