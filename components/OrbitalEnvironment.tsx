import { useMemo, type RefObject } from 'react'
import { AdditiveBlending, BackSide, Float32BufferAttribute, type Mesh } from 'three'

const planetVertex = `
  varying vec3 surface;
  varying vec3 worldNormal;
  varying vec3 eye;
  void main() {
    surface = normalize(position);
    vec3 worldPosition = (modelMatrix * vec4(position, 1.)).xyz;
    worldNormal = mat3(modelMatrix) * normal;
    eye = cameraPosition - worldPosition;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`
const noise = `
  float hash(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  float noise(vec3 p) {
    vec3 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(
      mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
`
const earthFragment = `
  varying vec3 surface;
  varying vec3 worldNormal;
  varying vec3 eye;
  ${noise}
  void main() {
    vec3 n = normalize(surface);
    vec3 normal = normalize(worldNormal);
    vec3 warp = vec3(noise(n*6.3),noise(n*7.1+2.),noise(n*5.4+4.))-.5;
    vec3 ground = n+warp*.23;
    float terrain = noise(ground*4.)*.63+noise(ground*9.)*.25+noise(ground*30.)*.12;
    vec3 ocean = mix(vec3(.009,.045,.18),vec3(.025,.24,.51),noise(n*7.));
    vec3 coast = mix(ocean,vec3(.025,.49,.52),smoothstep(.51,.56,terrain));
    vec3 land = mix(vec3(.03,.21,.16),vec3(.33,.56,.32),noise(n*16.));
    float day = .09+.91*smoothstep(-.32,.72,dot(normal,normalize(vec3(-4,6,4))));
    float limb = pow(1.-max(0.,dot(normal,normalize(eye))),4.);
    float glint = pow(max(0.,dot(reflect(-normalize(vec3(-4,6,4)),normal),normalize(eye))),16.);
    vec3 surfaceColor = mix(coast + vec3(.13,.20,.25)*glint,land,smoothstep(.55,.60,terrain));
    gl_FragColor = vec4(surfaceColor*day+vec3(.012,.24,.62)*limb*(.18+day*.82),1.);
    #include <colorspace_fragment>
  }
`
const cloudFragment = `
  varying vec3 surface;
  varying vec3 worldNormal;
  varying vec3 eye;
  ${noise}
  void main() {
    vec3 n = normalize(surface);
    vec3 flow = vec3(noise(n*4.7),noise(n*5.2+1.3),noise(n*5.1+4.))-.5;
    vec3 band = n + flow*.31;
    band.y *= 1.85;
    float cloud = noise(band*10.)*.58+noise(band*28.)*.27+noise(band*83.)*.15;
    float edge = smoothstep(0.,.24,dot(normalize(worldNormal),normalize(eye)));
    float day = .23+.77*smoothstep(-.34,.7,dot(normalize(worldNormal),normalize(vec3(-4,6,4))));
    gl_FragColor = vec4(vec3(.66,.85,.94)*day, smoothstep(.51,.76,cloud)*.78*edge);
    #include <colorspace_fragment>
  }
`

const atmosphereFragment = `
  varying vec3 worldNormal;
  varying vec3 eye;
  void main() {
    vec3 normal = normalize(worldNormal);
    float fringe = pow(max(0., 1. - abs(dot(normal,normalize(eye)))), 7.);
    float day = .16+.84*smoothstep(-.27,.8,dot(normal,normalize(vec3(-4.,6.,4.))));
    gl_FragColor = vec4(.03,.44,.95,fringe*day*.7);
    #include <colorspace_fragment>
  }
`

export default function OrbitalEnvironment({ earth, clouds, marker }: {
  earth: RefObject<Mesh>
  clouds: RefObject<Mesh>
  marker: RefObject<Mesh>
}) {
  const stars = useMemo(() => {
    const positions = []
    for (let i = 1; i <= 740; i++) {
      positions.push(
        ((i * .61803398875 % 1) - .5) * 115,
        ((i * .75487766625 % 1) - .5) * 75,
        -46 - (i % 13),
      )
    }
    return new Float32BufferAttribute(positions, 3)
  }, [])

  return <>
    <points>
      <bufferGeometry attach="geometry">
        <primitive object={stars} attach="attributes-position" />
      </bufferGeometry>
      <pointsMaterial color="#9fb9dc" size={.069} />
    </points>
    <mesh ref={earth} position={[-.95, -4.8, -4.2]}>
      <sphereGeometry args={[4.75, 64, 40]} />
      <shaderMaterial vertexShader={planetVertex} fragmentShader={earthFragment} />
    </mesh>
    <mesh ref={clouds} position={[-.95, -4.8, -4.2]}>
      <sphereGeometry args={[4.787, 64, 40]} />
      <shaderMaterial vertexShader={planetVertex} fragmentShader={cloudFragment} transparent depthWrite={false} />
    </mesh>
    <mesh position={[-.95, -4.8, -4.2]}>
      <sphereGeometry args={[4.84, 64, 40]} />
      <shaderMaterial vertexShader={planetVertex} fragmentShader={atmosphereFragment}
        side={BackSide} blending={AdditiveBlending} transparent depthWrite={false} />
    </mesh>
    <mesh ref={marker}>
      <sphereGeometry args={[.07, 12, 8]} />
      <meshBasicMaterial color="#b4f5ff" />
    </mesh>
  </>
}
