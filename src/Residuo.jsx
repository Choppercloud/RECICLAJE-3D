import * as THREE from 'three'

// Geometrías y texturas se crean una sola vez y se comparten entre instancias.
const cache = {}
const get = (k, f) => (cache[k] ??= f())
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

const canTexture = () => get('canTex', () => canvasTex(512, 256, (ctx, w, h) => {
  ctx.fillStyle = '#c8372d'; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#f4f4f0'
  ctx.beginPath(); ctx.moveTo(0, h * 0.58)
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.58 + Math.sin((x / w) * Math.PI * 8) * h * 0.05)
  ctx.lineTo(w, h * 0.74); ctx.lineTo(0, h * 0.74); ctx.fill()
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 56px sans-serif'; ctx.textAlign = 'center'
  ctx.fillText('SODA', w * 0.25, h * 0.42); ctx.fillText('SODA', w * 0.75, h * 0.42)
}))

const boxTexture = () => get('boxTex', () => canvasTex(256, 256, (ctx, w, h) => {
  ctx.fillStyle = '#b98b57'; ctx.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(0, y, w, 1.5) }
  for (let i = 0; i < 600; i++) { ctx.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '60,35,10'},0.06)`; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
  ctx.fillStyle = 'rgba(222,200,160,0.92)'; ctx.fillRect(w * 0.44, 0, w * 0.12, h)
  ctx.fillStyle = 'rgba(70,45,20,0.55)'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('FRÁGIL', 18, h * 0.8)
}))

function Bottle() {
  const body = get('bottle', () => lathe([[0.001, -0.35], [0.12, -0.35], [0.16, -0.32], [0.17, -0.26], [0.17, 0.04], [0.15, 0.12], [0.1, 0.2], [0.07, 0.25], [0.07, 0.32], [0.001, 0.32]]))
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color="#d6efff" transparent opacity={0.55} roughness={0.08} clearcoat={1} envMapIntensity={1.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.078, 0.078, 0.07, 20]} />
        <meshStandardMaterial color="#1f78d1" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.172, 0.172, 0.2, 24, 1, true]} />
        <meshStandardMaterial color="#3aa655" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Can() {
  return (
    <group>
      <mesh castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.34, 32, 1, true]} />
        <meshStandardMaterial map={canTexture()} metalness={0.8} roughness={0.32} side={THREE.DoubleSide} />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, s * 0.19, 0]} castShadow>
          <cylinderGeometry args={[s > 0 ? 0.12 : 0.13, 0.15, 0.04, 32]} />
          <meshStandardMaterial color="#cfd3d8" metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 0.212, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.004, 32]} />
        <meshStandardMaterial color="#dfe3e8" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.218, 0.02]}>
        <boxGeometry args={[0.07, 0.008, 0.04]} />
        <meshStandardMaterial color="#b8bcc2" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  )
}

function Box() {
  const tex = boxTexture()
  return (
    <mesh castShadow>
      <boxGeometry args={[0.7, 0.45, 0.55]} />
      <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={0.6} roughness={0.9} />
    </mesh>
  )
}

function Jar() {
  const body = get('jar', () => lathe([[0.001, -0.27], [0.18, -0.27], [0.21, -0.24], [0.21, 0.08], [0.17, 0.16], [0.125, 0.2], [0.125, 0.26], [0.001, 0.26]]))
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial color="#8fd8b9" transparent opacity={0.5} roughness={0.05} clearcoat={1} envMapIntensity={2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 0.07, 24]} />
        <meshStandardMaterial color="#d6a93b" metalness={0.9} roughness={0.35} />
      </mesh>
    </group>
  )
}

function Peel() {
  const geos = get('peel', () => [0, 1, 2].map((i) => {
    const a = (i * Math.PI * 2) / 3, c = Math.cos(a), s = Math.sin(a)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.22, 0), new THREE.Vector3(c * 0.1, 0.2, s * 0.1),
      new THREE.Vector3(c * 0.26, 0.08, s * 0.26), new THREE.Vector3(c * 0.34, -0.1, s * 0.34),
    ])
    return new THREE.TubeGeometry(curve, 16, 0.055, 6, false)
  }))
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#f1c93b" roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.1, 8]} />
        <meshStandardMaterial color="#6b5a2a" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Core() {
  const body = get('core', () => lathe([[0.001, -0.2], [0.09, -0.19], [0.1, -0.12], [0.06, -0.02], [0.06, 0.05], [0.1, 0.12], [0.09, 0.19], [0.001, 0.2]], 20))
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshStandardMaterial color="#e8dcae" roughness={0.7} />
      </mesh>
      {[0.185, -0.185].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.085, 0.018, 8, 20]} />
          <meshStandardMaterial color="#c2342b" roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.012, 0.016, 0.1, 6]} />
        <meshStandardMaterial color="#5a3d1e" />
      </mesh>
    </group>
  )
}

function Napkin() {
  const geo = get('napkin', () => {
    const g = new THREE.IcosahedronGeometry(0.22, 3)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const n = Math.sin(v.x * 18) * Math.cos(v.y * 21) + Math.sin(v.z * 17 + v.x * 9)
      v.multiplyScalar(1 + 0.12 * n)
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  })
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color="#f1e9ec" roughness={1} flatShading />
    </mesh>
  )
}

function Cup() {
  const body = get('cup', () => lathe([[0.001, -0.2], [0.1, -0.2], [0.17, 0.2], [0.185, 0.2], [0.185, 0.212], [0.165, 0.212], [0.09, -0.18], [0.001, -0.18]], 28))
  return (
    <group>
      <mesh geometry={body} castShadow>
        <meshStandardMaterial color="#f7f7f4" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.01, 24]} />
        <meshStandardMaterial color="#5a3825" roughness={0.25} />
      </mesh>
    </group>
  )
}

const SHAPES = { bottle: Bottle, can: Can, box: Box, jar: Jar, peel: Peel, core: Core, napkin: Napkin, cup: Cup }

export function Residuo({ kind }) {
  const Shape = SHAPES[kind] ?? Box
  return <Shape />
}
