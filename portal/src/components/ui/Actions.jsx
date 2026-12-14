import styled from '@emotion/styled';

/*
 * Jerarquía de acciones de las secciones con carrusel (Dónde dormir y Gastronomía):
 * - Principal (dorado): abre la ficha del lugar que se está mostrando.
 * - Secundaria (crema con texto verde oscuro): abre el listado completo de la sección.
 * Misma altura (44 px), tipografía e iconos (18 px a la izquierda; flecha a la derecha solo en la principal).
 */
const base = (t) => `
  display: inline-flex; align-items: center; justify-content: center; gap: .55rem; min-height: 44px; padding: .5rem 1.15rem;
  border-radius: 999px; cursor: pointer; text-decoration: none; white-space: nowrap;
  font: 700 .88rem/1.15 ${t.font.sans}; letter-spacing: .01em;
  transition: transform .3s ${t.ease}, filter .3s, background .25s, border-color .25s;
  svg { flex: none; width: 18px; height: 18px; }
  &:hover { transform: translateY(-2px); }
  &:focus-visible { outline: 3px solid ${t.color.goldLt}; outline-offset: 3px; }
  @media (max-width: 419px) { white-space: normal; text-align: left; }
`;
const primary = (t) => `${base(t)}
  border: 1.5px solid transparent; color: ${t.color.cocoaDk};
  background: linear-gradient(180deg, #E6C14E, ${t.color.mustard}); box-shadow: 0 6px 16px rgb(0 0 0 / .3);
  &:hover { filter: brightness(1.07); }
`;
const secondary = (t) => `${base(t)}
  border: 1.5px solid ${t.color.paperLt}; color: ${t.color.bosque}; background: ${t.color.paperLt};
  box-shadow: 0 8px 20px -10px rgb(0 0 0 / .75);
  svg { color: ${t.color.mustardDk}; }
  &:hover { background: #FFFDF8; border-color: ${t.color.mustard}; }
`;

export const PrimaryButton = styled.button`${({ theme }) => primary(theme)}`;
export const SecondaryButton = styled.button`${({ theme }) => secondary(theme)}`;
