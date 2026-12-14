import { useEffect, useRef } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import { RigidBody } from '@react-three/rapier'
import * as THREE from 'three'
import { useGame, playerPos, itemBodies } from './store'
import { BINS } from './data'
import { Residuo } from './Residuo'

/* ---------- Anillo pulsante (shader GLSL) que marca con qué se puede interactuar ---------- */
const RingMaterial = shaderMaterial(
  { uTime: 0, uColor: new THREE.Color('#ffe66b') },
  /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      float d = length(vUv - 0.5) * 2.0;
      float ring = smoothstep(0.68, 0.74, d) * (1.0 - smoothstep(0.86, 0.94, d));
      float pulse = 0.65 + 0.35 * sin(uTime * 5.0);
      float glow = (1.0 - smoothstep(0.0, 0.9, d)) * 0.18;
      float a = ring * pulse + glow;
      gl_FragColor = vec4(uColor, a);
      #include <colorspace_fragment>
    }
  `
)
extend({ RingMaterial })

/* ---------- Residuo con cuerpo físico ---------- */
function Item({ item }) {
  const body = useRef()
  useEffect(() => {
    itemBodies.set(item.uid, body)
    return () => itemBodies.delete(item.uid)
  }, [item.uid])
  return (
    <RigidBody
      ref={body} position={[item.x, item.y, item.z]} rotation={item.rotation}
      colliders="hull" restitution={0.25} friction={0.9} linearDamping={0.4} angularDamping={0.8}
    >
      <Residuo kind={item.def.shape} />
    </RigidBody>
  )
}

export function Items() {
  const items = useGame((s) => s.items)
  return items.map((it) => <Item key={it.uid} item={it} />)
}

/* ---------- Cercanía: decide qué se puede recoger o depositar ---------- */
export function Interactor() {
  const ring = useRef()
  const mat = useRef()

  useFrame((state) => {
    const s = useGame.getState()
    if (mat.current) mat.current.uTime = state.clock.elapsedTime
    if (s.phase !== 'playing') { ring.current.visible = false; return }

    let best = null
    if (!s.carried) {
      let d = 1.5
      for (const it of s.items) {
        const b = itemBodies.get(it.uid)?.current
        if (!b) continue
        const t = b.translation()
        if (t.y < -3) { s.removeItem(it.uid); continue } // cayó al mar
        if (t.y > 1.2) continue // aún cae
        const dist = Math.hypot(t.x - playerPos.x, t.z - playerPos.z)
        if (dist < d) { d = dist; best = { type: 'item', id: it.uid, label: it.def.name, x: t.x, z: t.z, size: 1.3 } }
      }
    } else {
      let d = 2.7
      for (const b of BINS) {
        const dist = Math.hypot(b.x - playerPos.x, b.z - playerPos.z)
        if (dist < d) { d = dist; best = { type: 'bin', id: b.id, label: b.label, x: b.x, z: b.z, size: 3.2 } }
      }
    }

    const cur = s.nearby
    if (best?.type !== cur?.type || best?.id !== cur?.id) {
      s.setNearby(best && { type: best.type, id: best.id, label: best.label })
    }
    ring.current.visible = !!best
    if (best) {
      ring.current.position.set(best.x, 0.04, best.z)
      ring.current.scale.setScalar(best.size)
    }
  })

  return (
    <mesh ref={ring} rotation-x={-Math.PI / 2} visible={false}>
      <planeGeometry args={[1, 1]} />
      <ringMaterial ref={mat} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  )
}
