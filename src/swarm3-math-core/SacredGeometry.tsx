import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PHI, GOLDEN_ANGLE_RAD, fib, fibonacciWord } from '../utils/phi'

export type GeometryKind =
  | 'flower-of-life'
  | 'metatron'
  | 'sri-yantra'
  | 'vesica'
  | 'platonic'
  | 'golden'
  | 'golden-angle'
  | 'fibonacci-spiral'
  | 'fibonacci-word'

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

function GoldenAnglePhyllotaxis() {
  const groupRef = useRef<THREE.Group>(null)
  const positions = useMemo(() => {
    const N = 420
    const scale = 0.09
    const out = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const theta = i * GOLDEN_ANGLE_RAD
      const r = scale * Math.sqrt(i)
      out[i * 3] = r * Math.cos(theta)
      out[i * 3 + 1] = r * Math.sin(theta)
      out[i * 3 + 2] = 0
    }
    return out
  }, [])
  const colors = useMemo(() => {
    const N = positions.length / 3
    const out = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      const t = i / N
      out[i * 3] = 0.54 + 0.3 * Math.cos(t * Math.PI * 2)
      out[i * 3 + 1] = 0.83
      out[i * 3 + 2] = 0.6 + 0.35 * Math.sin(t * Math.PI * 2)
    }
    return out
  }, [positions])
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.05
    }
  })
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return g
  }, [positions, colors])
  return (
    <group ref={groupRef}>
      <points>
        <primitive object={geom} attach="geometry" />
        <pointsMaterial size={0.08} vertexColors transparent opacity={0.9} />
      </points>
    </group>
  )
}

function FibonacciSpiral() {
  const { rectPts, arcPts } = useMemo(() => {
    const rects: THREE.Vector3[] = []
    const arcs: THREE.Vector3[] = []
    let x = 0
    let y = 0
    let dir = 0
    for (let i = 1; i <= 9; i++) {
      const s = fib(i) * 0.15
      const cx = dir === 0 ? x : dir === 1 ? x + s : dir === 2 ? x - s : x
      const cy = dir === 0 ? y : dir === 1 ? y : dir === 2 ? y - s : y - s
      rects.push(
        new THREE.Vector3(cx, cy, 0),
        new THREE.Vector3(cx + s, cy, 0),
        new THREE.Vector3(cx + s, cy, 0),
        new THREE.Vector3(cx + s, cy + s, 0),
        new THREE.Vector3(cx + s, cy + s, 0),
        new THREE.Vector3(cx, cy + s, 0),
        new THREE.Vector3(cx, cy + s, 0),
        new THREE.Vector3(cx, cy, 0),
      )
      const arcCx = dir === 0 ? cx + s : dir === 1 ? cx : dir === 2 ? cx + s : cx
      const arcCy = dir === 0 ? cy : dir === 1 ? cy : dir === 2 ? cy + s : cy + s
      const startAngle =
        dir === 0 ? Math.PI : dir === 1 ? -Math.PI / 2 : dir === 2 ? 0 : Math.PI / 2
      const segs = 48
      for (let k = 0; k <= segs; k++) {
        const a = startAngle + (Math.PI / 2) * (k / segs)
        const nx = arcCx + s * Math.cos(a)
        const ny = arcCy + s * Math.sin(a)
        if (k > 0) {
          arcs.push(
            new THREE.Vector3(
              arcCx + s * Math.cos(startAngle + (Math.PI / 2) * ((k - 1) / segs)),
              arcCy + s * Math.sin(startAngle + (Math.PI / 2) * ((k - 1) / segs)),
              0,
            ),
          )
          arcs.push(new THREE.Vector3(nx, ny, 0))
        }
      }
      if (dir === 0) {
        x = cx + s
        y = cy + s
      } else if (dir === 1) {
        x = cx
        y = cy + s
      } else if (dir === 2) {
        x = cx
        y = cy
      } else {
        x = cx + s
        y = cy
      }
      dir = (dir + 1) % 4
    }
    const bb = new THREE.Box3()
    rects.forEach((p) => bb.expandByPoint(p))
    const center = bb.getCenter(new THREE.Vector3())
    const recenter = (p: THREE.Vector3) => p.sub(center)
    return {
      rectPts: rects.map(recenter),
      arcPts: arcs.map((p) => p.sub(center)),
    }
  }, [])
  const rectGeom = useMemo(() => new THREE.BufferGeometry().setFromPoints(rectPts), [rectPts])
  const arcGeom = useMemo(() => new THREE.BufferGeometry().setFromPoints(arcPts), [arcPts])
  return (
    <>
      <lineSegments>
        <primitive object={rectGeom} attach="geometry" />
        <lineBasicMaterial color="#8a5cff" transparent opacity={0.45} />
      </lineSegments>
      <lineSegments>
        <primitive object={arcGeom} attach="geometry" />
        <lineBasicMaterial color="#ffb347" />
      </lineSegments>
    </>
  )
}

function FibonacciWordFractal() {
  const points = useMemo(() => {
    const word = fibonacciWord(12)
    const pts: THREE.Vector3[] = []
    let x = 0
    let y = 0
    let angle = 0
    const step = 0.04
    pts.push(new THREE.Vector3(0, 0, 0))
    for (let i = 0; i < word.length; i++) {
      x += step * Math.cos(angle)
      y += step * Math.sin(angle)
      pts.push(new THREE.Vector3(x, y, 0))
      if (word[i] === '0') {
        if (i % 2 === 0) angle += Math.PI / 2
        else angle -= Math.PI / 2
      }
    }
    const bb = new THREE.Box3()
    pts.forEach((p) => bb.expandByPoint(p))
    const center = bb.getCenter(new THREE.Vector3())
    const size = bb.getSize(new THREE.Vector3())
    const scale = 4.5 / Math.max(size.x, size.y, 0.0001)
    return pts.map((p) => new THREE.Vector3((p.x - center.x) * scale, (p.y - center.y) * scale, 0))
  }, [])
  const geom = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points])
  return (
    <line>
      <primitive object={geom} attach="geometry" />
      <lineBasicMaterial color="#00f5d4" />
    </line>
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
      {kind === 'golden-angle' && <GoldenAnglePhyllotaxis />}
      {kind === 'fibonacci-spiral' && <FibonacciSpiral />}
      {kind === 'fibonacci-word' && <FibonacciWordFractal />}
    </Canvas>
  )
}
