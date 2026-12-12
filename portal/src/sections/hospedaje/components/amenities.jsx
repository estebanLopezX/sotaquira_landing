const a = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, width: 18, height: 18 };

/** Servicios. Los de abajo (spa → recreation) se añadieron para los alojamientos reales de la guía SITUR. */
export const AMENITIES = {
  wifi: { label: 'WiFi', icon: <svg {...a}><path d="M5 12.5a10 10 0 0 1 14 0M1.5 9a15 15 0 0 1 21 0M8.5 16a5 5 0 0 1 7 0M12 20h.01" /></svg> },
  parking: { label: 'Parqueadero', icon: <svg {...a}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5" /></svg> },
  restaurant: { label: 'Restaurante', icon: <svg {...a}><path d="M4 3v6a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2V3M6.5 3v18M19 21V3c-2.5 1-4 3.5-4 7v3h4" /></svg> },
  pool: { label: 'Piscina', icon: <svg {...a}><path d="M2 8c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0M2 13c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0M2 18c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0" /></svg> },
  breakfast: { label: 'Desayuno', icon: <svg {...a}><path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16M7 3v3M10 3v3M13 3v3" /></svg> },
  pets: { label: 'Mascotas', icon: <svg {...a}><circle cx="6" cy="10" r="1.8" /><circle cx="10" cy="6" r="1.8" /><circle cx="14" cy="6" r="1.8" /><circle cx="18" cy="10" r="1.8" /><path d="M12 11c3 0 5 3 5 5.5 0 1.6-1.3 2.5-2.6 2.5-.9 0-1.5-.5-2.4-.5s-1.5.5-2.4.5C8.3 19 7 18.100 7 16.500 7 14 9 11 12 11Z" /></svg> },
  spa: { label: 'Jacuzzi y spa', icon: <svg {...a}><path d="M3 13h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM6 20l-1 1.5M18 20l1 1.5" /><path d="M8 10c0-1.2 1.2-1.2 1.2-2.6S8 5.8 8 4.6M12 10c0-1.2 1.2-1.2 1.2-2.6S12 5.8 12 4.6M16 10c0-1.2 1.2-1.2 1.2-2.6S16 5.8 16 4.6" /></svg> },
  fire: { label: 'Fogata y BBQ', icon: <svg {...a}><path d="M12 3c1 3 4.5 4.6 4.5 8.6A4.5 4.5 0 0 1 12 16a4.5 4.5 0 0 1-4.5-4.4c0-2 1-3.2 2-4 .2 1.5.9 2.4 1.8 2.9C11 8.5 11 5.5 12 3Z" /><path d="M4 21l16-3M4 18l16 3" /></svg> },
  view: { label: 'Vista al valle', icon: <svg {...a}><path d="M2 19l6.5-9 4 5.5 3-4L22 19Z" /><circle cx="17" cy="6" r="2" /></svg> },
  events: { label: 'Eventos', icon: <svg {...a}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3Z" /></svg> },
  cheese: { label: 'Queso Paipa D.O.', icon: <svg {...a}><path d="M3 15.5 14 7l7 3.5v7.5H3Z" /><path d="M3 15.5h18M8 12.3l.01 0M14 13h.01M17.5 16.5h.01" /><circle cx="9" cy="17.3" r=".9" /></svg> },
  workshops: { label: 'Talleres', icon: <svg {...a}><path d="M7 11a4 4 0 0 1 1.2-7.8A4.5 4.5 0 0 1 16 4a4 4 0 0 1 1 7.6V15H7Z" /><path d="M7 15v4.5h10V15M10 15v4.5M14 15v4.5" /></svg> },
  nature: { label: 'Senderismo y naturaleza', icon: <svg {...a}><path d="M12 21v-5" /><path d="M12 3 6.5 11h3L6 16h12l-3.5-5h3Z" /></svg> },
  recreation: { label: 'Recreación', icon: <svg {...a}><circle cx="12" cy="12" r="8.5" /><path d="M3.8 9.5c3 1.2 5.5 4 6.4 11M20.2 9.5c-3 1.2-5.5 4-6.4 11M7 4.8c2 1.6 3 4 5 4s3-2.4 5-4" /></svg> },
};
