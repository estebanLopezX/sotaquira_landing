/*
 * Textos del recorrido 3D. CONTENIDO DE EJEMPLO: provisional hasta que la Alcaldía valide los textos.
 * `from`/`to`: tramo del scroll (0–1) en el que se ve cada ficha.
 */
export const CHAPTERS = [
  {
    id: 'corceles', from: 0.3, to: 0.7, side: 'left', kicker: '01 · La plaza', title: 'Los Corceles de la Libertad',
    text: 'Dos caballos de metal ensamblado y una figura alada presiden la plaza principal, frente a la iglesia.',
  },
  {
    id: 'detalle', from: 0.7, to: 1.3, side: 'right', kicker: '02 · El detalle', title: 'Chapa, crines y bridas',
    text: 'Las piezas soldadas, las crines al viento y las bridas se descubren de cerca. Arrastra para rodear el monumento.',
  },
];

export const RAIL = [
  { at: 0, label: 'Portada' },
  { at: 0.5, label: 'Los Corceles de la Libertad' },
  { at: 1, label: 'El detalle del monumento' },
];
