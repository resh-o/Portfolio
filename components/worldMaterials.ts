import {
  BufferGeometry, Float32BufferAttribute, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial,
} from 'three'

// The source stream stores sRGB colors and a highlight strength from the offline renderer.
export const finishes = [
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .81 }),
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .52, metalness: .10 }),
  new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .28, metalness: .30 }),
  new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }),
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
    groups[shine < 0 ? 3 : shine > .65 ? 2 : shine > .36 ? 1 : 0].push(i / 10)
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
