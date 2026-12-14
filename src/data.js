// Código de colores de residuos en Colombia (Resolución 2184 de 2019, MinAmbiente).
// x, z: posición del contenedor en la isla; rot: hacia dónde mira (hacia el centro).
export const BINS = [
  { id: 'blanco', label: 'Blanco', sub: 'Aprovechables', key: '1', color: '#eeeee6', text: '#23303a', x: -5, z: -5.4,
    rule: 'El contenedor blanco recibe aprovechables limpios: plástico, vidrio, metal, papel y cartón.' },
  { id: 'verde', label: 'Verde', sub: 'Orgánicos', key: '2', color: '#3f9b4f', text: '#ffffff', x: 0, z: -7,
    rule: 'El contenedor verde recibe orgánicos: restos de comida y de jardín.' },
  { id: 'negro', label: 'Negro', sub: 'No aprovechables', key: '3', color: '#2b2e34', text: '#ffffff', x: 5, z: -5.4,
    rule: 'El contenedor negro recibe no aprovechables: papeles sucios, servilletas usadas, icopor con comida.' },
].map((b) => ({ ...b, rot: Math.atan2(-b.x, -b.z) }))

export const ITEMS = [
  { id: 'botella', name: 'Botella de plástico', bin: 'blanco', shape: 'bottle',
    fact: 'Las botellas PET se convierten en fibra textil. Vacíalas y aplástalas antes de reciclar.' },
  { id: 'lata', name: 'Lata de aluminio', bin: 'blanco', shape: 'can',
    fact: 'El aluminio se recicla una y otra vez sin perder calidad.' },
  { id: 'caja', name: 'Caja de cartón', bin: 'blanco', shape: 'box',
    fact: 'El cartón limpio y seco es aprovechable. Si está sucio de grasa, ya no lo es.' },
  { id: 'frasco', name: 'Frasco de vidrio', bin: 'blanco', shape: 'jar',
    fact: 'El vidrio se recicla sin límite. Si está roto, envuélvelo para proteger a quien lo recoge.' },
  { id: 'banano', name: 'Cáscara de banano', bin: 'verde', shape: 'peel',
    fact: 'Las cáscaras se convierten en compost, un abono natural para las plantas.' },
  { id: 'manzana', name: 'Corazón de manzana', bin: 'verde', shape: 'core',
    fact: 'Los restos de comida van al verde y se aprovechan en compostaje.' },
  { id: 'servilleta', name: 'Servilleta usada', bin: 'negro', shape: 'napkin',
    fact: 'Las servilletas y el papel higiénico usados no se pueden reciclar porque están contaminados.' },
  { id: 'vaso', name: 'Vaso de icopor con restos', bin: 'negro', shape: 'cup',
    fact: 'El icopor con restos de comida contamina el reciclaje: va al negro.' },
]
