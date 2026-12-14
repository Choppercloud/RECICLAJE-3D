import * as THREE from 'three'

export const WATER_LEVEL = -0.8
export const SIZE = 36
export const PLAY_RADIUS = 8 // zona plana donde se camina

function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
export function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Isla plana en el centro que desciende hacia el mar con borde irregular.
export function heightAt(x, z) {
  const r = Math.hypot(x, z)
  const rr = r + (noise2(x * 0.35, z * 0.35) - 0.5) * 1.2
  return -3.2 * smooth(8.6, 14, rr)
}

// Textura de alturas que usa el shader del agua para pintar profundidad y espuma.
export function makeHeightTexture() {
  const N = 256
  const data = new Uint8Array(N * N * 4)
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = -SIZE / 2 + (i / (N - 1)) * SIZE
      const z = -SIZE / 2 + (j / (N - 1)) * SIZE
      const v = Math.round(((heightAt(x, z) + 3.2) / 3.2) * 255)
      const k = (j * N + i) * 4
      data[k] = v; data[k + 1] = v; data[k + 2] = v; data[k + 3] = 255
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat)
  tex.minFilter = tex.magFilter = THREE.LinearFilter
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

export function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
