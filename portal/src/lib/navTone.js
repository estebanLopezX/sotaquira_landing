/*
 * Tono de la barra de navegación: "dark" (texto oscuro) cuando pasa sobre el papel claro de una
 * transición, "light" el resto del tiempo. Varias transiciones pueden opinar; gana "dark" si alguna lo pide.
 */
const owners = new Map();
export function setNavTone(owner, tone) {
  if (tone === 'dark') owners.set(owner, true); else owners.delete(owner);
  const next = owners.size ? 'dark' : 'light';
  const html = document.documentElement;
  if (html.dataset.navTone !== next) html.dataset.navTone = next;
}
