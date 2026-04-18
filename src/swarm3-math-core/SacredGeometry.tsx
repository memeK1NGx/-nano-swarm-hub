import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export type GeometryKind =
  | 'flower-of-life'
  | 'metatron'
  | 'sri-yantra'
  | 'vesica'
  | 'platonic'
  | 'golden'

const PHI = (1 + Math.sqrt(5)) / 2

function CircleLines({
  x,
  y,
  r,
  segments = 96,
  color = '#8a5cff',
}: {
  x: number
  y: number
  r: number
  segments?: number
  color?: string
}) {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      pts.push(new THREE.Vector3(x + r * Math.cos(a), y + r * Math.sin(a), 0))
    }
    return pts
  }, [x, y, r, segments])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])
  return (
    <line>
      <primitive object={geom} attach="geometry" />
      <lineBasicMaterial color={color} transparent opacity={0.8} />
    </line>
  )
}

function FlowerOfLife() {
  const circles = useMemo(() => {
    const r = 0.5
    const out: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }]
    const dx = r
    const dy = r * Math.sqrt(3)
    for (let ring = 1; ring <= 2; ring++) {
      for (let k = 0; k < 6 * ring; k++) {
        const angle = (k / (6 * ring)) * Math.PI * 2
        out.push({ x: Math.cos(angle) * ring * dx * 2, y: Math.sin(angle) * ring * dy })
      }
    }
    return { circles: out, r }
  }, [])
  return (
    <>
      {circles.circles.map((c, i) => (
        <CircleLines key={i} x={c.x} y={c.y} r={circles.r} />
      ))}
    </>
  )
}

function MetatronsCube() {
  const nodes = useMemo(() => {
    const r = 1.5
    const out: Array<[number, number]> = [[0, 0]]
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      out.push([Math.cos(a) * r, Math.sin(a) * r])
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      out.push([Math.cos(a) * r * Math.sqrt(3), Math.sin(a) * r * Math.sqrt(3)])
    }
    return out
  }, [])
  const lines = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        pts.push(new THREE.Vector3(nodes[i][0], nodes[i][1], 0))
        pts.push(new THREE.Vector3(nodes[j][0], nodes[j][1], 0))
      }
    }
    return pts
  }, [nodes])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(lines), [lines])
  return (
    <>
      <lineSegments>
        <primitive object={geom} attach="geometry" />
        <lineBasicMaterial color="#8a5cff" transparent opacity={0.3} />
      </lineSegments>
      {nodes.map((n, i) => (
        <CircleLines key={i} x={n[0]} y={n[1]} r={0.3} color="#00f5d4" />
      ))}
    </>
  )
}

function SriYantra() {
  const triangles = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const count = 9
    for (let i = 0; i < count; i++) {
      const up = i % 2 === 0
      const scale = 1 + i * 0.18
      const y = up ? -0.15 : 0.15
      const h = scale * 0.9 * (up ? 1 : -1)
      const w = scale * 1.1
      const A = new THREE.Vector3(0, y + h, 0)
      const B = new THREE.Vector3(-w / 2, y - h / 2, 0)
      const C = new THREE.Vector3(w / 2, y - h / 2, 0)
      pts.push(A, B, B, C, C, A)
    }
    return pts
  }, [])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(triangles), [triangles])
  return (
    <lineSegments>
      <primitive object={geom} attach="geometry" />
      <lineBasicMaterial color="#ffb347" transparent opacity={0.85} />
    </lineSegments>
  )
}

function Vesica() {
  const r = 1.2
  return (
    <>
      <CircleLines x={-r / 2} y={0} r={r} color="#8a5cff" />
      <CircleLines x={r / 2} y={0} r={r} color="#00d4ff" />
    </>
  )
}

function Platonics() {
  const groupRef = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.3
    groupRef.current.rotation.x = state.clock.elapsedTime * 0.15
  })
  const mat = <meshBasicMaterial color="#8a5cff" wireframe />
  return (
    <group ref={groupRef}>
      <mesh position={[-3, 0, 0]}>
        <tetrahedronGeometry args={[0.7]} />
        {mat}
      </mesh>
      <mesh position={[-1.5, 0, 0]}>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        {mat}
      </mesh>
      <mesh position={[0, 0, 0]}>
        <octahedronGeometry args={[0.75]} />
        {mat}
      </mesh>
      <mesh position={[1.5, 0, 0]}>
        <dodecahedronGeometry args={[0.7]} />
        {mat}
      </mesh>
      <mesh position={[3, 0, 0]}>
        <icosahedronGeometry args={[0.75]} />
        {mat}
      </mesh>
    </group>
  )
}

function GoldenSpiral() {
  const points = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const turns = 5
    const step = 0.02
    for (let t = 0; t <= turns * Math.PI * 2; t += step) {
      const r = 0.1 * Math.pow(PHI, t / (Math.PI / 2))
      pts.push(new THREE.Vector3(r * Math.cos(t), r * Math.sin(t), 0))
    }
    return pts
  }, [])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])
  return (
    <>
      <line>
        <primitive object={geom} attach="geometry" />
        <lineBasicMaterial color="#ffb347" />
      </line>
      <mesh>
        <circleGeometry args={[0.05, 32]} />
        <meshBasicMaterial color="#00f5d4" />
      </mesh>
    </>
  )
}

export function SacredGeometry({ kind }: { kind: GeometryKind }) {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 55 }} gl={{ antialias: true }}>
      <color attach="background" args={['#05060a']} />
      {kind === 'flower-of-life' && <FlowerOfLife />}
      {kind === 'metatron' && <MetatronsCube />}
      {kind === 'sri-yantra' && <SriYantra />}
      {kind === 'vesica' && <Vesica />}
      {kind === 'platonic' && <Platonics />}
      {kind === 'golden' && <GoldenSpiral />}
    </Canvas>
  )
}
