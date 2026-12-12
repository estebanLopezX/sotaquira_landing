import styled from '@emotion/styled';

/**
 * Reserva el alto de la barra fija dentro de la rejilla de cada sección.
 * Antes cada sección traía su propia barra; ahora hay una sola (SiteNav) para toda la página.
 */
const NavSpace = styled.div`grid-area: ${({ area = "nav" }) => area}; height: ${({ theme }) => theme.navH}; pointer-events: none;`;
export default NavSpace;
