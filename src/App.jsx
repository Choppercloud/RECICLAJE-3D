import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Leva } from 'leva'
import Scene from './Scene'
import { BINS } from './data'
import { useGame } from './store'

const DEBUG = window.location.hash === '#debug'

function Hud() {
  const { score, time, hits, carried } = useGame((s) => ({ score: s.score, time: s.time, hits: s.hits, carried: s.carried }))
  return (
    <div className="hud">
      <span><b>{score}</b> puntos</span>
      <span><b>{hits}</b> aciertos</span>
      <span className={time <= 10 ? 'low' : ''}><b>{time}</b> s</span>
      {carried && <span className="carry">Llevas: {carried.def.name}</span>}
    </div>
  )
}

function Prompt() {
  const { nearby, carried } = useGame((s) => ({ nearby: s.nearby, carried: s.carried }))
  let text = 'Camina hasta un residuo con W A S D.'
  if (nearby?.type === 'item') text = `Presiona E para recoger: ${nearby.label}`
  else if (carried && nearby?.type === 'bin') text = `Presiona E para depositar en el contenedor ${nearby.label.toLowerCase()}`
  else if (carried) text = `Llevas ${carried.def.name.toLowerCase()}. Camina hasta su contenedor.`
  return <p className="prompt">{text}</p>
}

export default function App() {
  const phase = useGame((s) => s.phase)
  const feedback = useGame((s) => s.feedback)
  const { score, hits, mistakes, start } = useGame((s) => ({ score: s.score, hits: s.hits, mistakes: s.mistakes, start: s.start }))

  useEffect(() => {
    if (phase !== 'playing') return
    const { tick, spawn } = useGame.getState()
    const a = setInterval(spawn, 2500)
    const b = setInterval(tick, 1000)
    return () => { clearInterval(a); clearInterval(b) }
  }, [phase])

  return (
    <>
      <Leva hidden={!DEBUG} />
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 4, 10], fov: 50 }}>
        <Scene />
      </Canvas>

      {phase === 'playing' && (
        <>
          <Hud />
          <Prompt />
          {feedback && <p className={`toast ${feedback.ok ? 'ok' : 'bad'}`} role="status">{feedback.text}</p>}
        </>
      )}

      {phase !== 'playing' && (
        <div className="overlay">
          <div className="card">
            {phase === 'intro' ? (
              <>
                <h1>Recicla en 3D</h1>
                <p>Camina por la isla, recoge los residuos y llévalos al contenedor correcto antes de que se acabe el tiempo.</p>
                <ul className="legend">
                  {BINS.map((b) => (
                    <li key={b.id}>
                      <span className="dot" style={{ background: b.color }} />
                      <span><b>{b.label}.</b> {b.rule.replace(/^El contenedor \w+ recibe /, 'Recibe ')}</span>
                    </li>
                  ))}
                </ul>
                <dl className="controls">
                  <dt>W A S D o flechas</dt><dd>caminar</dd>
                  <dt>Shift</dt><dd>correr</dd>
                  <dt>E</dt><dd>recoger y depositar</dd>
                  <dt>Mouse</dt><dd>girar la cámara; la rueda acerca y aleja</dd>
                </dl>
                <button onClick={start}>Empezar a jugar</button>
              </>
            ) : (
              <>
                <h1>Se acabó el tiempo</h1>
                <p>Hiciste <b>{score}</b> puntos: {hits} residuos bien clasificados y {mistakes} errores.</p>
                <button onClick={start}>Jugar de nuevo</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
