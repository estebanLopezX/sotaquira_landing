/*
 * Ilustración de ejemplo para las tarjetas sin foto: un interior con ventana a las montañas
 * y, sobre la mesa, el objeto de su categoría. Paleta y detalles varían con `seed`.
 */
const PALETTES = [
  { wall: ['#7A3A22', '#4A2112'], sky: ['#F2B66B', '#F7DDA4'], hill: '#3E5A3C', hill2: '#2D4530' },
  { wall: ['#2F4B43', '#1C2F2A'], sky: ['#9CC6D6', '#E9EFE2'], hill: '#4C6A45', hill2: '#35503A' },
  { wall: ['#8A5A2A', '#4F3216'], sky: ['#F4C98A', '#FBE8C2'], hill: '#5D6E3E', hill2: '#3F5230' },
  { wall: ['#5B2E35', '#331A1E'], sky: ['#E9A27A', '#F6D2AE'], hill: '#4E5E44', hill2: '#36452F' },
  { wall: ['#E9DFCB', '#C9B998'], sky: ['#A9D2E2', '#EEF5F0'], hill: '#5F7F4F', hill2: '#45623A' },
];

const Steam = ({ x, y }) => (
  <g stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".45">
    <path d={`M${x - 10} ${y} c-5 -9 5 -14 0 -24`} /><path d={`M${x + 6} ${y - 2} c-5 -9 5 -14 0 -24`} />
  </g>
);

function Prop({ category }) {
  switch (category) {
    case 'tradicional': return (
      <g>
        <Steam x={160} y={102} />
        <path d="M104 116 C106 150 128 164 160 164 C192 164 214 150 216 116Z" fill="#9A4521" />
        <ellipse cx="160" cy="116" rx="58" ry="16" fill="#C46A3A" /><ellipse cx="160" cy="118" rx="50" ry="12" fill="#B4762F" />
        <ellipse cx="140" cy="117" rx="10" ry="6" fill="#F2CB55" /><ellipse cx="172" cy="120" rx="11" ry="6" fill="#7A3B1E" /><circle cx="156" cy="114" r="3" fill="#4E8F36" /><circle cx="186" cy="114" r="3" fill="#4E8F36" />
        <path d="M98 122 c-10 0 -10 12 2 12M222 122 c10 0 10 12 -2 12" stroke="#7E3517" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    );
    case 'desayunos': return (
      <g>
        <ellipse cx="128" cy="150" rx="46" ry="12" fill="#F4F0E6" /><ellipse cx="128" cy="146" rx="30" ry="8" fill="#E9C77A" /><ellipse cx="124" cy="141" rx="26" ry="7" fill="#F0D58E" />
        <Steam x={204} y={104} />
        <path d="M184 112 h40 v30 a20 14 0 0 1 -40 0Z" fill="#F4F0E6" /><path d="M224 118 c12 0 12 18 0 18" stroke="#F4F0E6" strokeWidth="5" fill="none" />
        <ellipse cx="204" cy="112" rx="20" ry="5" fill="#6B3A1E" /><ellipse cx="204" cy="158" rx="30" ry="6" fill="#F4F0E6" opacity=".9" />
      </g>
    );
    case 'almuerzos': return (
      <g>
        <ellipse cx="150" cy="146" rx="58" ry="18" fill="#F4F0E6" /><ellipse cx="150" cy="144" rx="44" ry="12" fill="#EDE6D6" />
        <ellipse cx="132" cy="140" rx="18" ry="8" fill="#FBF8F0" /><ellipse cx="164" cy="141" rx="16" ry="7" fill="#8A4A24" />
        <circle cx="150" cy="148" r="6" fill="#5FA044" /><circle cx="160" cy="150" r="5" fill="#C94A3A" /><ellipse cx="176" cy="136" rx="9" ry="5" fill="#F2CB55" />
        <path d="M214 108 h22 l-3 50 h-16Z" fill="#F7A23B" opacity=".9" /><path d="M214 108 h22" stroke="#fff" strokeWidth="2" opacity=".6" />
      </g>
    );
    case 'cafes': return (
      <g>
        <Steam x={150} y={100} />
        <ellipse cx="150" cy="156" rx="40" ry="9" fill="#F4F0E6" />
        <path d="M124 112 h52 v24 a26 18 0 0 1 -52 0Z" fill="#F4F0E6" /><path d="M176 118 c14 0 14 20 0 20" stroke="#F4F0E6" strokeWidth="6" fill="none" />
        <ellipse cx="150" cy="112" rx="26" ry="6" fill="#4A2512" />
        <circle cx="214" cy="146" r="14" fill="#E8C27A" /><circle cx="214" cy="146" r="14" fill="none" stroke="#C99A4C" strokeWidth="2" />
        <circle cx="236" cy="152" r="11" fill="#E8C27A" /><circle cx="236" cy="152" r="11" fill="none" stroke="#C99A4C" strokeWidth="2" />
      </g>
    );
    case 'local': return (
      <g>
        <path d="M102 120 h66 v26 a33 8 0 0 1 -66 0Z" fill="#F1DF9F" /><ellipse cx="135" cy="120" rx="33" ry="8" fill="#F7EBBB" />
        <path d="M150 128 l18 -8 v26 l-18 8Z" fill="#E6CF84" />
        <path d="M186 152 c0 -30 12 -46 24 -46 s24 16 24 46Z" fill="#C46A3A" /><ellipse cx="210" cy="106" rx="9" ry="4" fill="#8A3C1B" />
        <path d="M86 158 h160" stroke="#6E4A2A" strokeWidth="3" opacity=".4" />
      </g>
    );
    default: return ( // rural
      <g>
        <path d="M98 128 h104 l-10 32 h-84Z" fill="#9C6B36" /><path d="M98 128 h104" stroke="#6E4A20" strokeWidth="4" />
        <path d="M104 140 h92M108 150 h84" stroke="#6E4A20" strokeWidth="2" opacity=".6" />
        <circle cx="120" cy="122" r="11" fill="#C9A35B" /><circle cx="140" cy="118" r="12" fill="#8E5F3A" /><circle cx="162" cy="122" r="11" fill="#C9A35B" />
        <path d="M176 126 l14 -24 l10 4 l-12 24Z" fill="#F2CB55" /><path d="M188 104 c6 -10 16 -12 20 -6" stroke="#5FA044" strokeWidth="4" fill="none" />
        <path d="M150 112 c-4 -14 6 -22 12 -18" stroke="#4E8F36" strokeWidth="4" fill="none" />
      </g>
    );
  }
}

export default function CardArt({ category, seed = 0 }) {
  const p = PALETTES[seed % PALETTES.length];
  const id = `ca${seed}`;
  const rural = category === 'rural';
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.wall[0]} /><stop offset="1" stopColor={p.wall[1]} /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.sky[0]} /><stop offset="1" stopColor={p.sky[1]} /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A4A26" /><stop offset="1" stopColor="#3E2210" /></linearGradient>
        <clipPath id={`${id}c`}><path d="M196 18 a42 30 0 0 1 84 0 v92 h-84Z" /></clipPath>
      </defs>

      {rural ? (
        <g>
          <rect width="320" height="180" fill={`url(#${id}s)`} />
          <path d="M0 92 C60 50 120 80 180 58 S290 40 320 62 V180 H0Z" fill={p.hill2} />
          <path d="M0 112 C80 84 160 108 230 88 S300 92 320 96 V180 H0Z" fill={p.hill} />
          {[30, 60, 90, 250, 280].map((x, i) => <path key={x} d={`M${x} ${116 - (i % 2) * 6} l7 -16 l7 16Z`} fill="#2D4530" />)}
        </g>
      ) : (
        <g>
          <rect width="320" height="180" fill={`url(#${id}w)`} />
          <g transform="translate(0 16)"><g clipPath={`url(#${id}c)`}>
            <rect x="190" y="-20" width="100" height="140" fill={`url(#${id}s)`} />
            <path d="M190 84 l26 -30 l18 16 l22 -26 l34 40 V120 H190Z" fill={p.hill2} />
            <path d="M190 96 C220 82 250 92 290 84 V120 H190Z" fill={p.hill} />
          </g>
          <path d="M196 18 a42 30 0 0 1 84 0 v92 h-84Z" fill="none" stroke="#F4EBDA" strokeWidth="5" opacity=".85" />
          <path d="M238 -12 v122M196 60 h84" stroke="#F4EBDA" strokeWidth="3" opacity=".6" /></g>
          {/* Bombillos colgantes */}
          <path d="M0 14 C50 34 110 34 170 16" stroke="#2A1A0E" strokeWidth="1.5" fill="none" />
          {[24, 60, 98, 136].map((x, i) => <g key={x}><circle cx={x} cy={24 + (i % 2 ? 4 : 1)} r="4" fill="#FFD887" /><circle cx={x} cy={24 + (i % 2 ? 4 : 1)} r="11" fill="#FFD887" opacity=".18" /></g>)}
          {/* Planta */}
          <path d="M36 112 c-10 -22 -2 -40 8 -46 M44 112 c4 -20 18 -30 26 -30 M40 112 c-18 -12 -24 -24 -22 -34" stroke="#4E8F36" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M26 110 h34 l-5 22 h-24Z" fill="#B4582D" />
        </g>
      )}
      {/* Mesa */}
      <path d="M0 132 H320 V180 H0Z" fill={`url(#${id}t)`} />
      <path d="M0 132 H320" stroke="#A9744A" strokeWidth="2" opacity=".6" />
      <Prop category={category} />
    </svg>
  );
}
