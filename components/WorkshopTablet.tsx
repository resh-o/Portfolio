import { useLoader } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { SRGBColorSpace, TextureLoader } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

function QuoteScreen() {
  const image = useLoader(TextureLoader, '/work/tradesman-quotes.webp')
  image.colorSpace = SRGBColorSpace
  image.anisotropy = 4

  return <mesh position={[0, .015, .062]}>
    <planeGeometry args={[1.68, .99]} />
    <meshBasicMaterial map={image} toneMapped={false} />
  </mesh>
}

export default function WorkshopTablet() {
  const body = useMemo(() => new RoundedBoxGeometry(1.88, 1.18, .108, 3, .045), [])
  useEffect(() => () => body.dispose(), [body])

  return <group position={[.84, -.115, 1.04]} rotation={[-.33, .24, .025]}>
    <mesh geometry={body} castShadow receiveShadow>
      <meshStandardMaterial color="#242827" roughness={.33} metalness={.42} />
    </mesh>
    <QuoteScreen />
    <mesh position={[0, .555, .054]}>
      <circleGeometry args={[.018, 16]} />
      <meshBasicMaterial color="#49514b" />
    </mesh>
    <mesh position={[0, -.35, -.30]} rotation={[.48, 0, 0]} castShadow>
      <boxGeometry args={[.79, .67, .048]} />
      <meshStandardMaterial color="#3b3631" roughness={.62} />
    </mesh>
  </group>
}
