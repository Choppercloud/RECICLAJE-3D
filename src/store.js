import { create } from 'zustand'
import { Vector3 } from 'three'
import { ITEMS, BINS } from './data'
import { playOk, playBad, playPick } from './sound'

export const TOTAL_TIME = 90
export const MAX_LIVE = 7
export const playerPos = new Vector3(0, 0, 4) // posición compartida sin re-render
export const itemBodies = new Map() // uid -> ref del RigidBody

let counter = 0
let popupId = 0
const rnd = () => Math.random() * 3

export function makeItem(o = {}) {
  const def = o.def ?? ITEMS[Math.floor(Math.random() * ITEMS.length)]
  const a = Math.random() * Math.PI * 2
  const r = 1 + Math.random() * 4.6
  return {
    uid: ++counter, def,
    x: Math.cos(a) * r, y: 5 + Math.random() * 2, z: Math.sin(a) * r,
    rotation: [rnd(), rnd(), rnd()],
    ...o,
  }
}

export const useGame = create((set, get) => ({
  phase: 'intro', // intro | playing | over
  items: [], carried: null, nearby: null,
  score: 0, hits: 0, mistakes: 0, time: TOTAL_TIME,
  feedback: null, reaction: null, binOpen: {}, popups: [],

  start() {
    playerPos.set(0, 0, 4)
    set({
      phase: 'playing', items: [makeItem(), makeItem(), makeItem(), makeItem()],
      carried: null, nearby: null, score: 0, hits: 0, mistakes: 0, time: TOTAL_TIME,
      feedback: null, reaction: null, binOpen: {}, popups: [],
    })
  },
  tick() {
    const t = get().time - 1
    set(t <= 0 ? { time: 0, phase: 'over', carried: null, nearby: null } : { time: t })
  },
  spawn() {
    const s = get()
    if (s.phase === 'playing' && s.items.length < MAX_LIVE) set({ items: [...s.items, makeItem()] })
  },
  removeItem(uid) { set((s) => ({ items: s.items.filter((i) => i.uid !== uid) })) },
  setNearby(n) { set({ nearby: n }) },

  interact() {
    const s = get()
    const n = s.nearby
    if (s.phase !== 'playing' || !n) return

    if (n.type === 'item' && !s.carried) {
      const item = s.items.find((i) => i.uid === n.id)
      if (!item) return
      playPick()
      set({
        carried: item, nearby: null,
        items: s.items.filter((i) => i.uid !== item.uid),
        feedback: { ok: true, text: `Llevas: ${item.def.name}. Busca su contenedor.` },
      })
    } else if (n.type === 'bin' && s.carried) {
      const item = s.carried
      const bin = BINS.find((b) => b.id === n.id)
      if (item.def.bin === n.id) {
        playOk()
        const id = ++popupId
        set({
          carried: null, score: s.score + 10, hits: s.hits + 1,
          feedback: { ok: true, text: `${item.def.name}: ${item.def.fact}` },
          reaction: { kind: 'agree', at: performance.now() },
          binOpen: { ...s.binOpen, [n.id]: performance.now() },
          popups: [...s.popups, { id, bin: n.id, text: '+10' }],
        })
        setTimeout(() => set((st) => ({ popups: st.popups.filter((p) => p.id !== id) })), 1300)
      } else {
        playBad()
        const right = BINS.find((b) => b.id === item.def.bin)
        set({
          carried: null, score: Math.max(0, s.score - 5), mistakes: s.mistakes + 1,
          feedback: { ok: false, text: `${item.def.name} no va en el contenedor ${bin.label.toLowerCase()}. ${right.rule}` },
          reaction: { kind: 'headShake', at: performance.now() },
          // el residuo regresa al suelo, cerca del contenedor
          items: [...s.items, makeItem({
            def: item.def, x: bin.x * 0.72 + (Math.random() - 0.5), z: bin.z * 0.72 + (Math.random() - 0.5), y: 1.6,
          })],
        })
      }
    }
  },
}))
