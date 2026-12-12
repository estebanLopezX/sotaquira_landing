// Tokens compartidos por todas las secciones (los mismos de Eventos, Dónde dormir, Gastronomía y Rutas).
export const theme = {
  color: {
    paramo: '#1F3B36', deep: '#14211F', gold: '#C9A227', goldLt: '#F0D77C', warm: '#F6F7F4', mist: '#E3E9E6',
    // Gastronomía y transiciones (papel)
    wood: '#1E140D', woodLt: '#3A2416', cream: '#F5EFE3', creamDk: '#E8DDC8', ink: '#2A2118', inkSoft: '#6B5D4D', terracotta: '#A9502C',
    // Portada 3D
    bosque: '#1F3A2C', bosqueDk: '#16291F', marfil: '#F7F0E1', marfilDk: '#EFE4CC', teja: '#B4482D', tejaDk: '#9C3A22',
  },
  font: {
    serif: "'Young Serif', Georgia, 'Times New Roman', serif",
    sans: "'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif",
    script: "'Caveat', 'Segoe Script', 'Brush Script MT', cursive",
    display: "'Playfair Display', 'Young Serif', Georgia, serif",
  },
  radius: '14px',
  navH: '72px',
  ease: 'cubic-bezier(.22, .8, .24, 1)',
};

// Mobile-first: se usan min-width.
export const mq = {
  tablet: '@media (min-width: 700px)',
  desktop: '@media (min-width: 1024px)',
  wide: '@media (min-width: 1100px)',
  reduce: '@media (prefers-reduced-motion: reduce)',
};
