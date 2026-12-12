// A ring of individually bevelled vanes. Each cross-section twists around
// the centreline, so one revolution turns the ribbon through half a turn.
export function makeSculpture() {
  const vertices: number[] = []
  const indices: number[] = []
  const vanes = 88
  const sides = 48
  const profile = [
    // Radius, depth, radial normal, face normal.
    [0, -.027, 0, -1], [.94, -.027, 0, -1], [.985, -.023, .55, -.84],
    [1, -.012, .94, -.34], [1, .012, .94, .34], [.985, .023, .55, .84],
    [.94, .027, 0, 1], [0, .027, 0, 1],
  ]
  for (let i = 0; i < vanes; i++) {
    const angle = i * Math.PI * 2 / vanes
    const c = Math.cos(angle), s = Math.sin(angle)
    const twist = angle * 1.5 + .5
    const a = Math.cos(twist), b = Math.sin(twist)
    const radius = 1.34 + .09 * Math.cos(3 * angle)
    const z = .28 * Math.sin(2 * angle - .3)
    const base = vertices.length / 6
    for (let ring = 0; ring < profile.length; ring++) {
      const [scale, depth, edge, face] = profile[ring]
      for (let j = 0; j < sides; j++) {
        const phi = j * Math.PI * 2 / sides
        const u = Math.cos(phi), v = Math.sin(phi)
        const x = scale * .78 * u, y = scale * .27 * v
        const radial = radius + a * x - b * y
        const d = Math.hypot(u / .78, v / .27)
        const nx = u / (.78 * d), ny = v / (.27 * d)
        const nr = edge * (a * nx - b * ny)
        vertices.push(radial * c - s * depth, radial * s + c * depth, z + b * x + a * y,
          nr * c - face * s, nr * s + face * c, edge * (b * nx + a * ny))
        if (ring < profile.length - 1) {
          const start = base + ring * sides
          const n = (j + 1) % sides
          indices.push(start + j, start + n, start + sides + j, start + n, start + sides + n, start + sides + j)
        }
      }
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
uniform vec2 angles;
uniform vec2 scale;
varying vec3 surface;
varying vec3 point;
vec3 rotate(vec3 p) {
  float c = cos(angles.x), s = sin(angles.x);
  p = vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z);
  c = cos(angles.y); s = sin(angles.y);
  p = vec3(p.x, c*p.y-s*p.z, s*p.y+c*p.z);
  return vec3(.94*p.x+.341*p.y, -.341*p.x+.94*p.y, p.z);
}
void main(){
  point = rotate(position);
  surface = rotate(normal);
  float w = 1.0 - point.z * .11;
  gl_Position = vec4(point.xy * scale, -point.z * .23, w);
}`

const fragmentSource = `
precision mediump float;
varying vec3 surface;
varying vec3 point;
void main() {
  vec3 n = normalize(surface);
  vec3 view = normalize(vec3(0.,0.,9.09) - point);
  vec3 r = reflect(-view,n);
  float sky = smoothstep(-.48,.65,r.y);
  vec3 metal = mix(vec3(.074,.065,.059),vec3(.61,.55,.47),sky);
  metal += vec3(.55,.51,.43) * smoothstep(.67,.91,dot(r,normalize(vec3(-.7,.65,.42))));
  metal += vec3(.71,.69,.65) * (1.-smoothstep(.04,.23,abs(r.y-.27+.21*r.x)));
  metal += vec3(.32,.17,.095) * smoothstep(.15,.88,r.x-.5*r.y);
  metal *= .82 + .18 * smoothstep(-1.3,.6,point.z);
  gl_FragColor = vec4(metal,1.);
}`

export const startingAngle = { yaw: -.34, pitch: .74 }

export function createSculptureRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()
  if (!program) return null
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)
    if (!shader) return
    gl!.shaderSource(shader, source)
    gl!.compileShader(shader)
    if (gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) gl!.attachShader(program!, shader)
    gl!.deleteShader(shader)
  }
  compile(gl.VERTEX_SHADER, vertexSource)
  compile(gl.FRAGMENT_SHADER, fragmentSource)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  const mesh = makeSculpture()
  const positions = gl.createBuffer()
  const triangles = gl.createBuffer()
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, positions)
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
  const attributes = ['position', 'normal']
  for (let offset = 0; offset < attributes.length; offset++) {
    const location = gl.getAttribLocation(program, attributes[offset])
    gl.enableVertexAttribArray(location)
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset * 12)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
  gl.enable(gl.DEPTH_TEST)
  const angles = gl.getUniformLocation(program, 'angles')
  const scale = gl.getUniformLocation(program, 'scale')
  return {
    draw(yaw: number, pitch: number) {
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      const density = Math.min(window.devicePixelRatio || 1, 1.75)
      const width = Math.round(w * density), height = Math.round(h * density)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(angles, yaw, pitch)
      const unit = Math.min(width, height * 1.12) * .394
      gl.uniform2f(scale, unit / width, unit / height)
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0)
    },
    dispose() {
      gl.deleteBuffer(positions)
      gl.deleteBuffer(triangles)
      gl.deleteProgram(program)
    },
  }
}
