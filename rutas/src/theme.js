// Mismos tokens que la sección de Eventos (sotaquira-hero), más los tonos cálidos de Gastronomía.
export const theme = {
  color: {
    paramo: '#1F3B36', deep: '#14211F', gold: '#C9A227', goldLt: '#F0D77C', warm: '#F6F7F4', mist: '#E3E9E6',
    // Gastronomía
    wood: '#1E140D', woodLt: '#3A2416', cream: '#F5EFE3', creamDk: '#E8DDC8', ink: '#2A2118', inkSoft: '#6B5D4D', terracotta: '#A9502C',
  },
  font: {
    serif: "'Young Serif', Georgia, 'Times New Roman', serif",
    sans: "'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif",
    script: "'Caveat', 'Segoe Script', 'Brush Script MT', cursive",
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
