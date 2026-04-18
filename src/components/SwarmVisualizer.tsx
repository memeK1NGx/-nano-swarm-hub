import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useHub } from '../state/store'

const COLOR_MAP = {
  healer: new THREE.Color('#39ff88'),
  builder: new THREE.Color('#ffb347'),
  math: new THREE.Color('#8a5cff'),
  ui: new THREE.Color('#00d4ff'),
} as const

type SwarmKey = keyof typeof COLOR_MAP

function Particles({ count, swarm }: { count: number; swarm: SwarmKey }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const base = COLOR_MAP[swarm]

  const seeds = useMemo(() => {
    return Array.from({ length: count }, () => ({
      radius: 1.4 + Math.random() * 2.1,
      speed: 0.25 + Math.random() * 0.6,
      phi: Math.random() * Math.PI * 2,
      theta: Math.random() * Math.PI,
      phase: Math.random() * Math.PI * 2,
    }))
  }, [count])

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      const phi = s.phi + t * s.speed * 0.5
      const theta = s.theta + Math.sin(t * s.speed + s.phase) * 0.3
      const r = s.radius + Math.sin(t * 0.5 + s.phase) * 0.2
      dummy.position.set(
        r * Math.sin(theta) * Math.cos(phi),
        r * Math.cos(theta),
        r * Math.sin(theta) * Math.sin(phi),
      )
      const scale = 0.03 + Math.abs(Math.sin(t + s.phase)) * 0.05
      dummy.scale.setScalar(scale)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color={base} transparent opacity={0.85} />
    </instancedMesh>
  )
}

function Core() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.2
    ref.current.rotation.x = state.clock.elapsedTime * 0.1
  })
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.9, 1]} />
      <meshBasicMaterial color="#00f5d4" wireframe opacity={0.5} transparent />
    </mesh>
  )
}

interface Props {
  compact?: boolean
  highlight?: SwarmKey
}

export function SwarmVisualizer({ compact = false, highlight }: Props) {
  const activePanel = useHub((s) => s.activePanel)
  const fallback: SwarmKey = activePanel === 'orchestrator' ? 'ui' : activePanel
  const focus: SwarmKey = highlight ?? fallback
  const count = compact ? 80 : 260

  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 55 }} gl={{ alpha: true, antialias: true }}>
      <color attach="background" args={['#05060a']} />
      <ambientLight intensity={0.3} />
      <Core />
      {(Object.keys(COLOR_MAP) as SwarmKey[]).map((k) => (
        <group key={k} visible={!compact || k === focus}>
          <Particles count={compact ? count : Math.floor(count / 4)} swarm={k} />
        </group>
      ))}
    </Canvas>
  )
}
