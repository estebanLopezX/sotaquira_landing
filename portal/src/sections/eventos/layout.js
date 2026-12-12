/**
 * Medidas del recorrido de Eventos. Viven en un archivo aparte (sin imágenes ni React) para que
 * el registro de secciones pueda reservar el alto exacto antes de descargar la sección.
 *
 * - MONTH_SVH: scroll que ocupa cada mes (en alto de pantalla). 42svh ≈ 4 golpes de rueda o medio deslizamiento en el celular.
 * - END_HOLD: tramo extra (en meses) en el que diciembre sigue fijo para poder leerlo antes de la transición.
 */
export const MONTH_COUNT = 12;
export const MONTH_SVH = 42;
export const END_HOLD = 0.7;
export const SPAN_SVH = Math.round((MONTH_COUNT + END_HOLD) * MONTH_SVH);
/** Alto real de la sección: una pantalla fija + el recorrido. */
export const EVENTOS_RESERVE = `${100 + SPAN_SVH}svh`;
