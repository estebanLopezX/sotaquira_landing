/** Tramo de scroll por parada del carrusel (Gastronomía y Dónde dormir) y alto total de la sección.
 *  Módulo aparte y sin estilos: config/sections.js lo usa sin cargar la sección. */
export const STEP_SVH = 70;
export const reserveFor = (n) => `${100 + (n - 1) * STEP_SVH}svh`;
