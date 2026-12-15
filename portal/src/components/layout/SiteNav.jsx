import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { asset } from '@/lib/asset';
import { goToSection } from '@/lib/scroller';
import { Close } from '@/components/ui/Icons';

/*
 * Barra única de la página, como la referencia: enlaces en serif alineados a la derecha, sin fondo.
 * Sobre el papel claro de las transiciones cambia a tinta oscura (html[data-nav-tone="dark"]).
 * El escudo y el nombre aparecen cuando ya no se ve el título grande de la portada.
 */
const Bar = styled.header`
  position: fixed; inset: 0 0 auto; z-index: 60; height: ${({ theme }) => theme.navH};
  display: flex; align-items: center; justify-content: flex-end; gap: 1rem; padding: 0 clamp(18px, 5.2vw, 82px);
  padding-top: clamp(0px, 1.2vw, 18px); color: ${({ theme }) => theme.color.marfil}; pointer-events: none;
  transition: color .45s ${({ theme }) => theme.ease};
  > * { pointer-events: auto; }
  html[data-nav-tone='dark'] & { color: ${({ theme }) => theme.color.ink}; }
  /* Sobre contenido que se desplaza por debajo (p. ej. el mapa de Rutas), la barra toma fondo para no mezclarse. */
  &::before { content: ''; position: absolute; inset: 0; z-index: -1; opacity: 0; transition: opacity .35s;
    background: linear-gradient(180deg, rgb(14 24 22 / .94), rgb(14 24 22 / .86)); box-shadow: 0 8px 24px rgb(0 0 0 / .3); }
  html[data-nav-solid] &::before { opacity: 1; }
  html[data-nav-solid][data-nav-tone='dark'] &::before { opacity: 0; }
`;
const Brand = styled.a`
  margin-right: auto; display: flex; align-items: center; gap: .6rem; color: inherit; text-decoration: none;
  font: 400 22px/1 ${({ theme }) => theme.font.serif}; letter-spacing: .01em; text-shadow: 0 1px 10px rgb(0 0 0 / .3);
  opacity: 1; transform: none; transition: opacity .5s, transform .5s ${({ theme }) => theme.ease};
  img { width: 30px; height: auto; filter: drop-shadow(0 2px 6px rgb(0 0 0 / .35)); }
  &[data-off='true'] { opacity: 0; transform: translateY(-8px); pointer-events: none; }
  html[data-nav-tone='dark'] & { text-shadow: none; }
`;
const Links = styled.nav`
  display: none; gap: clamp(22px, 4.6vw, 84px);
  @media (min-width: 900px) { display: flex; }
  a { position: relative; padding: 6px 0; color: inherit; text-decoration: none; white-space: nowrap;
      font: 400 clamp(17px, 1.55vw, 26px)/1.2 ${({ theme }) => theme.font.serif}; text-shadow: 0 1px 10px rgb(0 0 0 / .35); }
  html[data-nav-tone='dark'] & a { text-shadow: none; }
  a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: ${({ theme }) => theme.color.gold};
    transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.2,.7,.1,1); }
  a:hover::after, a:focus-visible::after, a[aria-current='true']::after { transform: scaleX(1); }
`;
const Burger = styled.button`
  display: grid; gap: 6px; width: 46px; height: 46px; place-content: center; cursor: pointer; border-radius: 12px;
  background: rgb(22 41 31 / .6); border: 1px solid rgb(194 162 104 / .5); color: ${({ theme }) => theme.color.marfil};
  span { display: block; width: 20px; height: 2px; background: currentColor; border-radius: 2px; }
  @media (min-width: 900px) { display: none; }
`;
const Overlay = styled.div`
  position: fixed; inset: 0; z-index: 70; display: grid; place-content: center; gap: 1.1rem; text-align: center;
  background: rgb(20 33 31 / .97); color: ${({ theme }) => theme.color.marfil};
  visibility: hidden; opacity: 0; transition: opacity .4s, visibility 0s .4s;
  &[data-open='true'] { visibility: visible; opacity: 1; transition: opacity .4s; }
  a { font: 1.9rem ${({ theme }) => theme.font.serif}; color: inherit; text-decoration: none; padding: .2rem 1rem; }
  a[aria-current='true'] { color: ${({ theme }) => theme.color.goldLt}; }
  .close { position: absolute; top: 14px; right: 14px; width: 46px; height: 46px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
`;

export default function SiteNav({ sections, active }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);
  const burgerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); burgerRef.current?.focus({ preventScroll: true }); };
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    goToSection(id);
  };

  const links = sections.map((s) => (
    <a key={s.id} href={`#${s.id}`} aria-current={active === s.id} onClick={(e) => go(e, s.id)}>{s.label}</a>
  ));

  return (
    <Bar>
      <Brand href="#inicio" onClick={(e) => go(e, 'inicio')} data-off={active === 'inicio'} aria-label="Sotaquirá, ir al inicio">
        <img src={asset('img/comun/escudo.webp')} alt="" width="30" height="29" />Sotaquirá
      </Brand>
      <Links aria-label="Principal">{links}</Links>
      <Burger ref={burgerRef} type="button" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><span /><span /><span /></Burger>
      <Overlay data-open={open} role="dialog" aria-modal="true" aria-label="Menú" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
        <button ref={closeRef} className="close" type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú"><Close size={24} /></button>
        {links}
      </Overlay>
    </Bar>
  );
}
