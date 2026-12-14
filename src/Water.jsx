import { useMemo, useRef } from 'react'
import { useFrame, extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { WATER_LEVEL, SIZE, makeHeightTexture } from './terrain'

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  float wave(vec2 p) {
    return sin(p.x * 0.6 + uTime * 1.2) * 0.06
         + sin(p.y * 0.8 + uTime * 0.9) * 0.05
         + sin((p.x + p.y) * 1.7 + uTime * 1.6) * 0.02;
  }
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.y += wave(world.xz);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uLevel;
  uniform float uSize;
  uniform sampler2D uHeight;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uSky;
  varying vec3 vWorld;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec2 p = vWorld.xz;
    // altura del fondo (codificada de 0 a 1 => -3.2 a 0)
    float ground = texture2D(uHeight, (p + uSize * 0.5) / uSize).r * 3.2 - 3.2;
    float depth = uLevel - ground;

    vec3 col = mix(uDeep, uShallow, 1.0 - smoothstep(0.0, 1.8, depth));

    // normal analítica de las olas
    float t = uTime;
    float dx = 0.036 * cos(p.x * 0.6 + t * 1.2) + 0.034 * cos((p.x + p.y) * 1.7 + t * 1.6);
    float dz = 0.040 * cos(p.y * 0.8 + t * 0.9) + 0.034 * cos((p.x + p.y) * 1.7 + t * 1.6);
    vec3 N = normalize(vec3(-dx * 3.0, 1.0, -dz * 3.0));
    vec3 V = normalize(cameraPosition - vWorld);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    col = mix(col, uSky, fresnel * 0.55);

    vec3 L = normalize(vec3(0.5, 0.7, 0.4));
    float spec = pow(max(dot(N, normalize(L + V)), 0.0), 120.0);
    col += spec * 0.9;

    // espuma en la orilla
    float n = noise(p * 2.2 + t * 0.25);
    float foam = 1.0 - smoothstep(0.0, 0.28, depth + 0.05 * sin(t * 2.0 + n * 6.0));
    col = mix(col, vec3(1.0), foam * (0.55 + 0.45 * n));

    // el horizonte se funde con el cielo
    col = mix(col, uSky, smoothstep(32.0, 75.0, length(p)));

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const WaterMaterial = shaderMaterial(
  {
    uTime: 0, uLevel: WATER_LEVEL, uSize: SIZE, uHeight: null,
    uShallow: new THREE.Color('#62d6c9'),
    uDeep: new THREE.Color('#1b6aa6'),
    uSky: new THREE.Color('#cfe8f0'),
  },
  vertexShader,
  fragmentShader
)
extend({ WaterMaterial })

export default function Water() {
  const mat = useRef()
  const heightTex = useMemo(() => makeHeightTexture(), [])
  useFrame((s) => { if (mat.current) mat.current.uTime = s.clock.elapsedTime })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={WATER_LEVEL}>
      <planeGeometry args={[170, 170, 160, 160]} />
      <waterMaterial ref={mat} uHeight={heightTex} />
    </mesh>
  )
}
