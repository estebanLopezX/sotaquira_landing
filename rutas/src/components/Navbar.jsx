import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { NAV_LINKS } from '../data/navigation';
import { mq } from '../theme';
import { GoldLink } from './GoldButton';
import { Close } from './Icons';
import escudo from '../assets/escudo.webp';

const Bar = styled.header`
  position: relative; z-index: 5; height: ${({ theme }) => theme.navH};
  display: flex; align-items: center; gap: 1.5rem; padding-inline: clamp(1rem, 4.5vw, 3.2rem);
`;
const Brand = styled.a`
  display: flex; align-items: center; gap: .7rem; margin-right: auto; text-decoration: none; color: inherit; white-space: nowrap;
  img { height: 46px; width: auto; }
  strong { display: block; font: clamp(1.4rem, 2.2vw, 1.9rem)/1 ${({ theme }) => theme.font.serif}; font-weight: 400; }
  small { display: block; margin-top: .2rem; font-size: .58rem; letter-spacing: .24em; text-transform: uppercase; color: ${({ theme }) => theme.color.mist}; }
`;
const Links = styled.nav`
  display: none;
  ${mq.wide} { display: flex; gap: clamp(.8rem, 1.9vw, 2.4rem); }
  a { position: relative; padding: .4rem 0; font-size: .82rem; white-space: nowrap; font-weight: 500; color: ${({ theme }) => theme.color.warm}; text-decoration: none; }
  a::after { content: ''; position: absolute; inset: auto 0 0 0; height: 2px; background: ${({ theme }) => theme.color.warm}; opacity: .8; transform: scaleX(0); transform-origin: left; transition: transform .35s ${({ theme }) => theme.ease}; }
  a:hover::after { transform: scaleX(1); }
  a[aria-current='page'] { font-weight: 700; }
  a[aria-current='page']::after { background: ${({ theme }) => theme.color.gold}; transform: scaleX(1); opacity: 1; }
`;
const Cta = styled(GoldLink)`display: none; padding: .55rem 1.2rem; font-size: .8rem; ${mq.tablet} { display: inline-flex; }`;
const Burger = styled.button`
  display: grid; place-content: center; gap: 5px; width: 44px; height: 44px; background: none; border: 0; cursor: pointer;
  span { display: block; width: 22px; height: 2px; background: ${({ theme }) => theme.color.warm}; border-radius: 2px; }
`;
const Overlay = styled.div`
  position: fixed; inset: 0; z-index: 50; display: grid; place-content: center; gap: 1.2rem; text-align: center;
  background: rgb(20 33 31 / .97); backdrop-filter: blur(10px);
  visibility: ${({ open }) => (open ? 'visible' : 'hidden')}; opacity: ${({ open }) => (open ? 1 : 0)};
  transition: opacity .4s, visibility 0s ${({ open }) => (open ? '0s' : '.4s')};
  a:not(.cta) { font: 1.8rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.warm}; text-decoration: none; }
  a[aria-current='page'] { color: ${({ theme }) => theme.color.goldLt}; }
`;
const CloseBtn = styled.button`position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer;`;

export default function Navbar({ ctaHref = "/rutas" }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = ''; };
  }, [open]);

  return (
    <Bar>
      <Brand href="/" aria-label="Sotaquirá, Boyacá - Colombia. Ir al inicio">
        <img src={escudo} alt="" width="48" height="46" />
        <span><strong>Sotaquirá</strong><small>Boyacá · Colombia</small></span>
      </Brand>
      <Links aria-label="Principal">
        {NAV_LINKS.map((l) => <a key={l.id} href={l.href} aria-current={l.current ? 'page' : undefined}>{l.label}</a>)}
      </Links>
      <Cta href={ctaHref}>Explorar Sotaquirá</Cta>
      <Burger aria-label="Abrir menú" aria-haspopup="dialog" onClick={() => setOpen(true)}><span /><span /><span /></Burger>

      <Overlay open={open} role="dialog" aria-modal="true" aria-label="Menú" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
        <CloseBtn ref={closeRef} onClick={() => setOpen(false)} aria-label="Cerrar menú"><Close /></CloseBtn>
        {NAV_LINKS.map((l) => <a key={l.id} href={l.href} aria-current={l.current ? 'page' : undefined} onClick={() => setOpen(false)}>{l.label}</a>)}
        <GoldLink className="cta" href={ctaHref} style={{ justifySelf: 'center', marginTop: '.6rem' }}>Explorar Sotaquirá</GoldLink>
      </Overlay>
    </Bar>
  );
}
