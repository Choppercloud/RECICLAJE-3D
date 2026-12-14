import { Suspense, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  OrbitControls, Environment, Sky, Sparkles, Text3D, Center, useHelper, useMatcapTexture,
} from '@react-three/drei'
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier'
import { useControls } from 'leva'
import { Perf } from 'r3f-perf'
import * as THREE from 'three'
import font from 'three/examples/fonts/helvetiker_bold.typeface.json'
import Island from './Island'
import Water from './Water'
import Bins from './Bins'
import Player from './Player'
import { Items, Interactor } from './Items'
import { playerPos } from './store'

const DEBUG = window.location.hash === '#debug'

function Title() {
  const [matcap] = useMatcapTexture('7B5254_E9DCC7_B19986_C8AC91', 256)
  return (
    <Center position={[0, 4.4, -10]}>
      <Text3D font={font} size={0.9} height={0.22} bevelEnabled bevelSize={0.02} bevelThickness={0.03}>
        RECICLA EN 3D
        <meshMatcapMaterial matcap={matcap} />
      </Text3D>
    </Center>
  )
}

// La cámara orbita con el mouse y sigue al personaje.
function CameraRig() {
  const ref = useRef()
  useFrame(({ camera }) => {
    const c = ref.current
    if (!c) return
    const dx = playerPos.x - c.target.x
    const dz = playerPos.z - c.target.z
    c.target.x += dx; c.target.z += dz
    camera.position.x += dx; camera.position.z += dz
  })
  return (
    <OrbitControls
      ref={ref} makeDefault enablePan={false}
      minDistance={4} maxDistance={12}
      minPolarAngle={0.5} maxPolarAngle={Math.PI / 2.15}
      target={[0, 1.2, 4]}
    />
  )
}

export default function Scene() {
  const light = useRef()
  const { helpers, physicsDebug } = useControls('Depuración', { helpers: false, physicsDebug: false })
  useHelper(helpers && light, THREE.DirectionalLightHelper, 1.5)

  return (
    <>
      <Sky sunPosition={[8, 6, 5]} turbidity={4} rayleigh={1.4} mieCoefficient={0.005} mieDirectionalG={0.8} />
      <ambientLight intensity={0.3} />
      <directionalLight
        ref={light} position={[8, 10, 6]} intensity={2} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-13} shadow-camera-right={13}
        shadow-camera-top={13} shadow-camera-bottom={-13} shadow-camera-far={40}
      />
      <Suspense fallback={null}>
        <Environment preset="park" />
        <Title />
        <Player />
      </Suspense>

      <Island />
      <Water />
      <Bins />
      <Sparkles count={70} scale={[16, 5, 16]} position-y={2.6} size={4} speed={0.35} color="#fff7c2" />

      <Physics debug={physicsDebug} gravity={[0, -9.8, 0]}>
        <RigidBody type="fixed">
          <CuboidCollider args={[9.5, 0.25, 9.5]} position={[0, -0.25, 0]} />
        </RigidBody>
        <Items />
      </Physics>

      <Interactor />
      <CameraRig />

      {helpers && <><axesHelper args={[3]} /><gridHelper args={[20, 20]} /></>}
      {DEBUG && <Perf position="top-left" />}
    </>
  )
}
