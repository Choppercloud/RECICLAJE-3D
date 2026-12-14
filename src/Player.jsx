import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import * as THREE from 'three'
import { playerPos, useGame } from './store'
import { BINS } from './data'
import { PLAY_RADIUS } from './terrain'
import { Residuo } from './Residuo'

const keys = new Set()
const WALK = 2.4, RUN = 4.6
const up = new THREE.Vector3(0, 1, 0)
const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3()

export default function Player() {
  const group = useRef()
  const carry = useRef()
  const modelUrl = `${import.meta.env.BASE_URL}models/Xbot.glb`
  const { scene, animations } = useGLTF(modelUrl)
  const { actions } = useAnimations(animations, group)
  const { camera } = useThree()
  const current = useRef('')
  const yaw = useRef(Math.PI)
  const carried = useGame((s) => s.carried)

  useEffect(() => {
    scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false } })
    for (const n of ['agree', 'headShake']) {
      actions[n]?.setLoop(THREE.LoopOnce, 1)
      if (actions[n]) actions[n].clampWhenFinished = true
    }
  }, [scene, actions])

  useEffect(() => {
    const down = (e) => {
      if (e.repeat) return
      keys.add(e.code)
      if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); useGame.getState().interact() }
    }
    const upKey = (e) => keys.delete(e.code)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', upKey)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', upKey) }
  }, [])

  const play = (name) => {
    if (current.current === name || !actions[name]) return
    actions[name].reset().fadeIn(0.2).play()
    actions[current.current]?.fadeOut(0.2)
    current.current = name
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = useGame.getState()
    const playing = s.phase === 'playing'

    const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0)
    const r = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0)
    const running = keys.has('ShiftLeft') || keys.has('ShiftRight')

    // movimiento relativo a la cámara
    camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize()
    right.crossVectors(fwd, up)
    move.set(0, 0, 0).addScaledVector(fwd, f).addScaledVector(right, r)
    const moving = playing && move.lengthSq() > 0
    if (moving) {
      move.normalize()
      const speed = running ? RUN : WALK
      playerPos.x += move.x * speed * dt
      playerPos.z += move.z * speed * dt
      // límite de la zona plana de la isla
      const d = Math.hypot(playerPos.x, playerPos.z)
      if (d > PLAY_RADIUS) { playerPos.x *= PLAY_RADIUS / d; playerPos.z *= PLAY_RADIUS / d }
      // los contenedores son sólidos
      for (const b of BINS) {
        const dx = playerPos.x - b.x, dz = playerPos.z - b.z
        const dist = Math.hypot(dx, dz)
        if (dist < 1.25) { playerPos.x = b.x + (dx / dist) * 1.25; playerPos.z = b.z + (dz / dist) * 1.25 }
      }
      let diff = Math.atan2(move.x, move.z) - yaw.current
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      yaw.current += diff * Math.min(1, dt * 10)
    }

    group.current.position.copy(playerPos)
    group.current.rotation.y = yaw.current

    const reacting = s.reaction && performance.now() - s.reaction.at < 1500 && !moving
    play(reacting ? s.reaction.kind : moving ? (running ? 'run' : 'walk') : 'idle')

    if (carry.current) carry.current.position.y = 1.05 + Math.sin(state.clock.elapsedTime * 6) * (moving ? 0.03 : 0.008)
  })

  return (
    <group ref={group} position={[0, 0, 4]}>
      <primitive object={scene} />
      <group ref={carry} position={[0, 1.05, 0.55]}>
        {carried && <Residuo kind={carried.def.shape} />}
      </group>
    </group>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/Xbot.glb`)
