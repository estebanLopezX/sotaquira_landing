// Íconos de trazo (24×24) en currentColor. Decorativos: aria-hidden.
const base = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false };
const I = (paths) => function Icon({ size = 20 }) { return <svg {...base} width={size} height={size}>{paths}</svg>; };

export const ArrowRight = I(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowUp = I(<path d="M12 19V5M6 11l6-6 6 6" />);
export const Close = I(<path d="M6 6l12 12M18 6L6 18" />);
export const Pin = I(<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>);
export const Clock = I(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>);
export const Storefront = I(<><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5.5 11.5V20h13v-8.5M10 20v-5h4v5" /></>);

// Rasgos de la portada
export const Pot = I(<><path d="M4 10h16M5 10c0 5 2.5 8 7 8s7-3 7-8" /><path d="M2.5 10h1.5M20 10h1.5M9 6.5c0-1 1-1 1-2M13 6.5c0-1 1-1 1-2" /></>);
export const Barn = I(<><path d="M3.5 10 12 4l8.5 6" /><path d="M5.5 9v11h13V9" /><path d="M9.5 20v-6h5v6M9.5 14l5 6M14.5 14l-5 6" /></>);
export const Wheat = I(<><path d="M12 21V8" /><path d="M12 12c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4ZM12 12c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4ZM12 16.5c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4ZM12 16.5c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4ZM12 8c-1.3-1-1.3-3 0-4.5 1.3 1.5 1.3 3.5 0 4.5Z" /></>);
export const HomeHeart = I(<><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M12 17.5s-3-1.8-3-3.7a1.5 1.5 0 0 1 3-.6 1.5 1.5 0 0 1 3 .6c0 1.9-3 3.7-3 3.7Z" /></>);

// Categorías
export const Cup = I(<><path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z" /><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 6c0-1 1-1 1-2M12 6c0-1 1-1 1-2" /></>);
export const Sun = I(<><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>);
export const Plate = I(<><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="3.8" /><path d="M2.5 4v5a1.5 1.5 0 0 0 1.5 1.5V20M4 4v5M21.5 4c-1.5 1-2 3-2 6h2V20" /></>);
export const Leaf = I(<><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" /><path d="M5 19 13 11" /></>);
export const Grid = I(<><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>);
export const ChevronLeft = I(<path d="M15 6l-6 6 6 6" />);
export const ChevronRight = I(<path d="M9 6l6 6-6 6" />);

// Rutas
export const Footprints = I(<><path d="M7 4.5c1.6 0 2.5 1.7 2.5 3.8S8.6 12 7.3 12 5 10.8 5 8.6 5.6 4.5 7 4.5ZM5.5 14.5h3.4l-.3 2.2a1.6 1.6 0 0 1-3.1-.1Z" /><path d="M17 8.5c1.4 0 2 2.4 2 4.6s-1 3.4-2.3 3.4-2.2-1.5-2.2-3.6.9-4.4 2.5-4.4ZM15.1 18.5h3.4l-.1.6a1.7 1.7 0 0 1-3.3.1Z" /></>);
export const Gauge = I(<><path d="M4 17a8 8 0 1 1 16 0" /><path d="M12 17l3.5-5" /></>);
export const Route = I(<><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16" /></>);
export const Church = I(<><path d="M12 2.5v4M10.3 4.3h3.4M12 6.5 7 11v9.5h10V11Z" /><path d="M4 20.5h16M10.5 20.5v-4a1.5 1.5 0 0 1 3 0v4" /></>);
export const Tree = I(<><path d="M12 21v-5" /><path d="M12 3 6.5 11h3L6 16h12l-3.5-5h3Z" /></>);
export const Mask = I(<><path d="M4.5 5.5c5 1.5 10 1.5 15 0V11c0 5-3.5 8.5-7.5 8.5S4.5 16 4.5 11Z" /><path d="M8 10.5h2.2M13.8 10.5H16M9.5 14.5c1.5 1 3.5 1 5 0" /></>);
export const Backpack = I(<><path d="M7 8a5 5 0 0 1 10 0v12H7Z" /><path d="M10 5V3.5h4V5M7 13h10M10 13v2.5h4V13" /></>);

// Dónde dormir
export const Building = I(<path d="M4 21h16M6 21V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16M10 8h.01M14 8h.01M10 12h.01M14 12h.01M10 16h4v5" />);
export const ChevronDown = I(<path d="M6 9l6 6 6-6" />);
export const Menu = I(<path d="M4 7h16M4 12h16M4 17h16" />);

// Fichas de detalle
export const Phone = I(<path d="M5 4h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.3 6.3l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />);
export const Tag = I(<><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.6 6.6a1.5 1.5 0 0 1-2.1 0Z" /><circle cx="8" cy="8" r="1.4" /></>);
export const CalendarCheck = I(<><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" /></>);
export const User = I(<><circle cx="12" cy="8" r="3.8" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>);
