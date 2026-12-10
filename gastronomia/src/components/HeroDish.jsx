import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';

/*
 * Ilustración de la cazuela de cocido boyacense (SVG, sin fotos).
 * Cuando haya una fotografía propia del plato, puede reemplazarse este componente por un <img>.
 */
const rise = keyframes`
  0% { transform: translateY(14px) scaleX(.92); opacity: 0; }
  35% { opacity: .55; }
  100% { transform: translateY(-46px) scaleX(1.08); opacity: 0; }
`;
const Svg = styled.svg`
  width: 100%; height: auto; overflow: visible;
  .steam path { animation: ${rise} 4.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center bottom; }
  .steam path:nth-of-type(2) { animation-delay: 1.5s; }
  .steam path:nth-of-type(3) { animation-delay: 3s; }
  @media (prefers-reduced-motion: reduce) { .steam path { animation: none; opacity: .35; } }
`;

// Piezas del guiso: [tipo, x, y, escala, rotación]
const PIECES = [
  ['meat', 175, 175, 1.1, -12], ['potato', 250, 168, 1, 8], ['corn', 330, 160, 1, -18], ['meat', 410, 172, .95, 20],
  ['yuca', 150, 215, .9, 15], ['potato', 225, 222, 1.15, -6], ['meat', 305, 210, 1.2, 4], ['potato', 395, 220, 1, 30],
  ['corn', 460, 205, .85, 35], ['yuca', 345, 245, .9, -10], ['meat', 260, 250, .8, 40], ['potato', 175, 248, .8, 12], ['meat', 430, 245, .75, -25],
];
const HERBS = [[200, 160], [290, 150], [370, 150], [445, 190], [165, 196], [280, 190], [350, 192], [245, 205], [320, 240], [400, 205], [210, 238], [470, 228], [375, 255], [290, 262]];

function Piece({ type, x, y, s, r }) {
  const t = `translate(${x} ${y}) rotate(${r}) scale(${s})`;
  if (type === 'potato') return (
    <g transform={t}>
      <ellipse rx="30" ry="21" fill="url(#gPotato)" />
      <ellipse rx="13" ry="6" cx="-7" cy="-9" fill="#FFF3B8" opacity=".55" />
    </g>
  );
  if (type === 'corn') return (
    <g transform={t}>
      <rect x="-34" y="-17" width="68" height="34" rx="16" fill="url(#gCorn)" />
      {[-22, -11, 0, 11, 22].map((cx) => [-8, 2, 11].map((cy) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="4.4" fill="#F7D35A" stroke="#C99520" strokeWidth="1" />))}
    </g>
  );
  if (type === 'yuca') return (
    <g transform={t}>
      <path d="M-34 -6 C-20 -20 22 -20 34 -4 C26 12 -24 14 -34 -6Z" fill="#F3EAD0" stroke="#D5C49B" strokeWidth="1.5" />
      <path d="M-20 -6 C-6 -12 10 -12 22 -5" stroke="#FFF" strokeWidth="3" opacity=".6" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={t}>
      <path d="M-32 4 C-34 -14 -12 -24 6 -20 C26 -18 36 -6 32 8 C28 20 -24 24 -32 4Z" fill="url(#gMeat)" />
      <path d="M-18 -10 C-6 -16 10 -15 20 -9" stroke="#C9794A" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

export default function HeroDish() {
  return (
    <Svg viewBox="0 0 600 420" role="img" aria-labelledby="dish-title">
      <title id="dish-title">Ilustración: cazuela de barro con cocido boyacense, papas, mazorca y carne</title>
      <defs>
        <radialGradient id="gBody" cx=".42" cy=".25" r=".9">
          <stop offset="0" stopColor="#C9693A" /><stop offset=".55" stopColor="#9A4521" /><stop offset="1" stopColor="#4E1F0C" />
        </radialGradient>
        <linearGradient id="gRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D88452" /><stop offset="1" stopColor="#8A3C1B" />
        </linearGradient>
        <radialGradient id="gBroth" cx=".5" cy=".45" r=".6">
          <stop offset="0" stopColor="#D79A48" /><stop offset=".7" stopColor="#A9662A" /><stop offset="1" stopColor="#6E3A14" />
        </radialGradient>
        <radialGradient id="gPotato" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#FBE07A" /><stop offset="1" stopColor="#D9A532" /></radialGradient>
        <linearGradient id="gCorn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F9DD72" /><stop offset="1" stopColor="#D49A22" /></linearGradient>
        <radialGradient id="gMeat" cx=".45" cy=".3" r=".8"><stop offset="0" stopColor="#9C5530" /><stop offset="1" stopColor="#4F2410" /></radialGradient>
        <radialGradient id="gJug" cx=".35" cy=".35" r=".8"><stop offset="0" stopColor="#B86238" /><stop offset="1" stopColor="#4A1E0C" /></radialGradient>
        <filter id="fBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="fSteam" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
        <clipPath id="cBroth"><ellipse cx="300" cy="200" rx="232" ry="70" /></clipPath>
      </defs>

      {/* Jarra de barro al fondo */}
      <g opacity=".9">
        <path d="M400 30 C392 60 372 78 372 118 C372 150 394 168 430 168 C466 168 488 150 488 118 C488 78 468 60 460 30Z" fill="url(#gJug)" />
        <ellipse cx="430" cy="30" rx="34" ry="9" fill="#7A3416" />
        <path d="M486 80 C520 82 524 128 484 140" stroke="#6A2A10" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M388 92 C390 120 402 140 418 150" stroke="#E7A274" strokeWidth="5" fill="none" opacity=".35" strokeLinecap="round" />
      </g>

      {/* Sombra en la mesa */}
      <ellipse cx="300" cy="392" rx="262" ry="26" fill="#000" opacity=".55" filter="url(#fBlur)" />

      {/* Cuerpo de la cazuela */}
      <path d="M26 196 C30 300 140 380 300 382 C460 380 570 300 574 196Z" fill="url(#gBody)" />
      <path d="M60 236 C92 316 180 352 262 360" stroke="#E59A6A" strokeWidth="7" fill="none" opacity=".28" strokeLinecap="round" />
      <path d="M40 262 C120 300 480 300 560 262" stroke="#3A1607" strokeWidth="3" fill="none" opacity=".35" />
      {/* Asas */}
      <path d="M28 206 C-4 204 -6 240 30 244" stroke="#7E3517" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="M572 206 C604 204 606 240 570 244" stroke="#7E3517" strokeWidth="13" fill="none" strokeLinecap="round" />

      {/* Borde y caldo */}
      <ellipse cx="300" cy="196" rx="276" ry="86" fill="url(#gRim)" />
      <ellipse cx="300" cy="200" rx="240" ry="74" fill="#5A260F" />
      <ellipse cx="300" cy="202" rx="232" ry="70" fill="url(#gBroth)" />
      <g clipPath="url(#cBroth)">
        {PIECES.map(([type, x, y, s, r], i) => <Piece key={i} type={type} x={x} y={y + 4} s={s} r={r} />)}
        {HERBS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y + 4}) rotate(${i * 47})`}>
            <path d="M0 0 C4 -8 12 -8 12 0 C12 6 4 7 0 0Z" fill={i % 3 ? '#3F7F2F' : '#62A346'} />
            <path d="M0 0 C-6 -6 -12 -2 -10 4 C-8 8 -2 6 0 0Z" fill="#4E8F36" />
          </g>
        ))}
        {[[205, 186], [360, 232], [280, 172], [430, 196]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="14" ry="3.5" fill="#FFE9B8" opacity=".35" />)}
      </g>
      <path d="M70 176 C150 124 450 124 530 176" stroke="#F0B07E" strokeWidth="4" fill="none" opacity=".4" strokeLinecap="round" />

      {/* Cuchara de palo */}
      <g>
        <path d="M468 166 L566 52" stroke="#8B5A2B" strokeWidth="13" strokeLinecap="round" />
        <path d="M470 162 L564 54" stroke="#C08A52" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </g>

      {/* Vapor */}
      <g className="steam" fill="none" stroke="#FFF" strokeWidth="18" strokeLinecap="round" filter="url(#fSteam)" opacity=".5">
        <path d="M230 150 C214 120 246 100 230 66" />
        <path d="M300 140 C284 108 318 86 300 46" />
        <path d="M372 150 C356 120 388 100 372 66" />
      </g>
    </Svg>
  );
}
