import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Html } from '@react-three/drei'
import * as THREE from 'three'
import { BINS } from './data'
import { useGame } from './store'

function Bin({ def }) {
  const lid = useRef()
  useFrame(() => {
    const s = useGame.getState()
    const near = s.carried && s.nearby?.type === 'bin' && s.nearby.id === def.id
    const recent = performance.now() - (s.binOpen[def.id] ?? -1e9) < 900
    lid.current.rotation.x = THREE.MathUtils.lerp(lid.current.rotation.x, near || recent ? -1.25 : 0, 0.15)
  })

  return (
    <group position={[def.x, 0, def.z]} rotation-y={def.rot}>
      {/* cuerpo ahusado */}
      <mesh position={[0, 0.725, 0]} rotation-y={Math.PI / 4} scale={[1, 1, 0.85]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 0.72, 1.45, 4]} />
        <meshPhysicalMaterial color={def.color} roughness={0.5} clearcoat={0.3} />
      </mesh>
      {/* tapa con bisagra atrás */}
      <group ref={lid} position={[0, 1.45, -0.57]}>
        <mesh position={[0, 0.05, 0.6]} castShadow>
          <boxGeometry args={[1.5, 0.1, 1.24]} />
          <meshPhysicalMaterial color={def.color} roughness={0.45} clearcoat={0.3} />
        </mesh>
      </group>
      {/* manija y ruedas */}
      <mesh position={[0, 1.32, -0.66]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.04, 0.04, 1.1, 10]} />
        <meshStandardMaterial color="#1c1d20" roughness={0.6} />
      </mesh>
      {[-0.5, 0.5].map((x) => (
        <mesh key={x} position={[x, 0.15, -0.45]} rotation-z={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.1, 18]} />
          <meshStandardMaterial color="#1c1d20" roughness={0.8} />
        </mesh>
      ))}
      {/* rótulos en la cara frontal */}
      <group position={[0, 0.8, 0.515]} rotation-x={0.094}>
        <Text position={[0, 0.2, 0]} fontSize={0.3} color={def.text} anchorX="center" fontWeight={700}>{def.label}</Text>
        <Text position={[0, -0.12, 0]} fontSize={0.14} color={def.text} anchorX="center">{def.sub}</Text>
        <Text position={[0, -0.4, 0]} fontSize={0.14} color={def.text} anchorX="center">{`tecla ${def.key}`}</Text>
      </group>
    </group>
  )
}

export default function Bins() {
  const popups = useGame((s) => s.popups)
  return (
    <>
      {BINS.map((b) => <Bin key={b.id} def={b} />)}
      {popups.map((p) => {
        const b = BINS.find((x) => x.id === p.bin)
        return (
          <Html key={p.id} position={[b.x, 2.6, b.z]} center zIndexRange={[10, 0]}>
            <div className="popup">{p.text}</div>
          </Html>
        )
      })}
    </>
  )
}
