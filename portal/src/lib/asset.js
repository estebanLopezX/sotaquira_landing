// Ruta a un archivo de /public que funciona aunque el sitio se publique en una subcarpeta.
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
