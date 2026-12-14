import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { SIZE, heightAt, noise2, mulberry32, PLAY_RADIUS } from './terrain'
import { BINS } from './data'

/* ---------- Terreno con colores por altura ---------- */
function Terrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, 180, 180)
    g.rotateX(-Math.PI / 2)
    const pos = g.attributes.position
    const col = new Float32Array(pos.count * 3)
    const c = new THREE.Color()
    const grassA = new THREE.Color('#5c9e42'), grassB = new THREE.Color('#86c25a')
    const sand = new THREE.Color('#e6d6a4'), wet = new THREE.Color('#b9a77a')
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const h = heightAt(x, z)
      pos.setY(i, h)
      if (h > -0.12) c.copy(grassA).lerp(grassB, noise2(x * 1.3, z * 1.3))
      else if (h > -0.75) c.copy(sand).lerp(wet, Math.min(1, (-h - 0.12) / 0.63) * 0.4)
      else c.copy(wet)
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} />
    </mesh>
  )
}

/* ---------- Instancing: miles de objetos con una sola llamada de dibujo ---------- */
function Instanced({ count, seed, place, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const rand = mulberry32(seed)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    const p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const o = place(rand)
      p.set(...o.pos); e.set(...(o.rot || [0, rand() * 6.28, 0])); q.setFromEuler(e)
      const k = o.scale ?? 1
      s.set(...(Array.isArray(k) ? k : [k, k, k]))
      m.compose(p, q, s)
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, col.set(o.color))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [count, seed, place])
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow receiveShadow>{children}</instancedMesh>
}

const GREENS = ['#4f9a3a', '#63ad45', '#79bf52', '#8fcf63']
const FLOWERS = ['#ffffff', '#ff7aa2', '#ffd23f', '#a37bff', '#ff9a4d']

const inDisc = (rand, rMin, rMax) => {
  const a = rand() * Math.PI * 2
  const r = Math.sqrt(rMin * rMin + rand() * (rMax * rMax - rMin * rMin))
  return [Math.cos(a) * r, Math.sin(a) * r]
}

function Grass() {
  const place = useMemo(() => (rand) => {
    const [x, z] = inDisc(rand, 1, 8.6)
    return { pos: [x, heightAt(x, z) + 0.14, z], scale: [1, 0.7 + rand() * 0.9, 1],
      color: GREENS[Math.floor(rand() * GREENS.length)] }
  }, [])
  return (
    <Instanced count={1100} seed={7} place={place}>
      <coneGeometry args={[0.05, 0.32, 4]} />
      <meshStandardMaterial roughness={0.9} />
    </Instanced>
  )
}

function Flowers() {
  const place = useMemo(() => (rand) => {
    const [x, z] = inDisc(rand, 2, 8)
    return { pos: [x, 0.07, z], scale: 0.7 + rand() * 0.8, color: FLOWERS[Math.floor(rand() * FLOWERS.length)] }
  }, [])
  return (
    <Instanced count={140} seed={21} place={place}>
      <sphereGeometry args={[0.07, 8, 8]} />
      <meshStandardMaterial roughness={0.6} />
    </Instanced>
  )
}

function Rocks() {
  const place = useMemo(() => (rand) => {
    const a = rand() * Math.PI * 2
    const r = 9 + rand() * 2.2
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    return { pos: [x, heightAt(x, z) + 0.05, z], rot: [rand() * 3, rand() * 3, rand() * 3],
      scale: [0.3 + rand() * 0.6, 0.2 + rand() * 0.4, 0.3 + rand() * 0.6], color: rand() > 0.5 ? '#8d8a84' : '#a39f96' }
  }, [])
  return (
    <Instanced count={26} seed={3} place={place}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={1} flatShading />
    </Instanced>
  )
}

/* ---------- Palmeras ---------- */
function Palm({ angle, radius, lean }) {
  const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius
  const leaf = useMemo(() => {
    const g = new THREE.ConeGeometry(0.3, 1.9, 5)
    g.translate(0, 0.95, 0)
    return g
  }, [])
  return (
    <group position={[x, heightAt(x, z), z]} rotation={[0, -angle, 0]}>
      <group rotation={[0, 0, lean]}>
        <mesh position={[0, 1.7, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.2, 3.4, 8]} />
          <meshStandardMaterial color="#8a6a47" roughness={1} />
        </mesh>
        <group position={[0, 3.4, 0]}>
          {Array.from({ length: 8 }, (_, k) => (
            <group key={k} rotation={[0, (k / 8) * Math.PI * 2, 0]}>
              <mesh geometry={leaf} rotation={[0, 0, 1.2 + (k % 3) * 0.25]} scale={[1, 1, 0.2]} castShadow>
                <meshStandardMaterial color={k % 2 ? '#3e8f3a' : '#4fa347'} roughness={0.8} />
              </mesh>
            </group>
          ))}
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[Math.cos(k * 2.1) * 0.16, -0.12, Math.sin(k * 2.1) * 0.16]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color="#5b3d22" roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

/* ---------- Muelle de madera ---------- */
function Pier() {
  const planks = Array.from({ length: 10 }, (_, i) => 9.2 + i * 0.55)
  return (
    <group position={[0, 0, 3]}>
      {planks.map((x, i) => (
        <mesh key={i} position={[x, -0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.1, 1.7]} />
          <meshStandardMaterial color={i % 2 ? '#a9794a' : '#b98757'} roughness={0.85} />
        </mesh>
      ))}
      {[10, 12.5, 14].map((x) => [-0.75, 0.75].map((z) => (
        <mesh key={`${x}${z}`} position={[x, -0.6, z]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, 1.2, 8]} />
          <meshStandardMaterial color="#6d4a2b" roughness={1} />
        </mesh>
      )))}
    </group>
  )
}

/* ---------- Plaza de piedra bajo los contenedores ---------- */
function Plaza() {
  return (
    <mesh position={[0, 0.012, -5.2]} rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[4.9, 48, Math.PI * 0.12, Math.PI * 0.76]} />
      <meshStandardMaterial color="#d8d0bd" roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

export default function Island() {
  const palms = [0.3, 0.95, 1.7, 2.35, 3.1, 3.7, 4.35, 5.1, 5.75]
  return (
    <>
      <Terrain />
      <Grass />
      <Flowers />
      <Rocks />
      <Pier />
      {palms.map((a, i) => (
        <Palm key={i} angle={a} radius={9.1 + (i % 3) * 0.45} lean={0.1 + (i % 3) * 0.05} />
      ))}
    </>
  )
}
