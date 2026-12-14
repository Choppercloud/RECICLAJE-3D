# Recicla en 3D

Juego de aprendizaje en Web 3D. Un personaje camina por una isla, recoge residuos y los deposita en el contenedor correcto según el código de colores de Colombia (blanco, verde y negro; Resolución 2184 de 2019 del Ministerio de Ambiente).

## Enlaces
- **Juego desplegado:** [https://choppercloud.github.io/RECICLAJE-3D/](https://choppercloud.github.io/RECICLAJE-3D/)
- **Repositorio:** [https://github.com/Choppercloud/RECICLAJE-3D](https://github.com/Choppercloud/RECICLAJE-3D)

## Problema y requerimientos
- **Necesidad real:** muchas personas no saben en qué contenedor va cada residuo.
- **Funcionales:** moverse en tercera persona, recoger y depositar residuos, retroalimentación educativa en cada acción, puntaje y tiempo límite (90 s).
- **No funcionales:** estándares abiertos (WebGL, glTF), corre en el navegador, rendimiento fluido en un portátil común.

## Stack
React 18, Three.js, React Three Fiber, Drei, Rapier (físicas), Zustand (estado), Leva y r3f-perf (depuración), Vite.

## Ejecutar
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera /dist para desplegar (Vercel, Netlify, GitHub Pages)
```
Modo depuración: `http://localhost:5173/#debug` (panel Leva, helpers, colisiones y r3f-perf).

## Controles
W A S D o flechas: caminar. Shift: correr. E: recoger y depositar. Mouse: orbitar la cámara; rueda: zoom.

## Dónde se aplica cada tema del curso
| Bloque | Tema | Dónde |
|---|---|---|
| 1 | Escena, cámara, renderizador | `App.jsx` (Canvas), `Scene.jsx` |
| 1 | Three.js, R3F, Drei | todo el proyecto |
| 2 | Geometrías | `Residuo.jsx` (Lathe, Tube, Icosahedron deformada, Cylinder) |
| 2 | Modelos 3D | `public/models/Xbot.glb` con `useGLTF` |
| 2 | Controles de cámara | `OrbitControls` que sigue al personaje (`Scene.jsx`) |
| 2 | Iluminación y sombras | `directionalLight` con sombras de 2048 px, `Environment`, `Sky` |
| 2 | Helpers | `DirectionalLightHelper`, `axesHelper`, `gridHelper` (Leva) |
| 2 | Environment y partículas | `Environment`, `Sparkles` |
| 3 | Matcap | título 3D (`useMatcapTexture`) |
| 3 | Texturas y PBR | materiales físicos (vidrio, plástico, aluminio) y texturas generadas con canvas + bump (`Residuo.jsx`) |
| 3 | HTML 3D, texto 2D y 3D | `Html` (+10 sobre el contenedor), `Text` (rótulos), `Text3D` (título) |
| 3 | Multimedia | sonidos sintetizados con Web Audio (`sound.js`) |
| 4 | Animaciones | personaje (idle, walk, run, agree, headShake), tapas de contenedores, olas |
| 4 | Eventos de teclado y mouse | `Player.jsx`, `OrbitControls` |
| 4 | Navegación | movimiento relativo a la cámara, límites de isla, colisión con contenedores |
| 4 | Físicas | `@react-three/rapier`: los residuos caen, ruedan y rebotan |
| 5 | Depuración | Leva + r3f-perf (`#debug`) |
| 5 | Optimización | `InstancedMesh` para pasto, flores y rocas; geometrías y texturas compartidas; `dpr` limitado |
| 6 | Shaders GLSL | `Water.jsx` (olas, profundidad, espuma, reflejo) y anillo pulsante en `Items.jsx` |

## Pendiente antes de entregar
1. **Blender:** modelar un contenedor (o un residuo), exportarlo a `.glb`, optimizarlo y cargarlo con `useGLTF` en `Bins.jsx`. Es lo único del bloque 6 que falta y conviene que sea de tu autoría.
2. **Texturas PBR de archivo:** descargar un set (por ejemplo de ambientCG) para los tablones del muelle y aplicarlo con `useTexture`.

## Créditos
Personaje Xbot: ejemplos de three.js (animaciones de Mixamo).
