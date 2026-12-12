const a = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, width: 18, height: 18 };

export const AMENITIES = {
  wifi: { label: 'WiFi', icon: <svg {...a}><path d="M5 12.5a10 10 0 0 1 14 0M1.5 9a15 15 0 0 1 21 0M8.5 16a5 5 0 0 1 7 0M12 20h.01" /></svg> },
  parking: { label: 'Parqueadero', icon: <svg {...a}><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5" /></svg> },
  restaurant: { label: 'Restaurante', icon: <svg {...a}><path d="M4 3v6a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2V3M6.5 3v18M19 21V3c-2.5 1-4 3.5-4 7v3h4" /></svg> },
  pool: { label: 'Piscina', icon: <svg {...a}><path d="M2 8c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0M2 13c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0M2 18c1.3 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0" /></svg> },
  breakfast: { label: 'Desayuno', icon: <svg {...a}><path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM16 10h1.5a2.5 2.5 0 0 1 0 5H16M7 3v3M10 3v3M13 3v3" /></svg> },
  pets: { label: 'Mascotas', icon: <svg {...a}><circle cx="6" cy="10" r="1.8" /><circle cx="10" cy="6" r="1.8" /><circle cx="14" cy="6" r="1.8" /><circle cx="18" cy="10" r="1.8" /><path d="M12 11c3 0 5 3 5 5.5 0 1.6-1.3 2.5-2.6 2.5-.9 0-1.5-.5-2.4-.5s-1.5.5-2.4.5C8.3 19 7 18.100 7 16.500 7 14 9 11 12 11Z" /></svg> },
};
