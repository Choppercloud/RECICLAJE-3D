// Sonidos sintetizados con Web Audio (sin archivos externos).
let ctx
function tone(freq, start, dur, type = 'sine', vol = 0.15) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const t = ctx.currentTime + start
    o.type = type
    o.frequency.value = freq
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + dur)
  } catch { /* sin audio disponible */ }
}
export const playPick = () => tone(520, 0, 0.09, 'triangle')
export const playOk = () => { tone(660, 0, 0.12); tone(880, 0.1, 0.22) }
export const playBad = () => tone(170, 0, 0.3, 'sawtooth', 0.09)
