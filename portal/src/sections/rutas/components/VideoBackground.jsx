import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { asset } from '@/lib/asset';

// Archivos en public/video/ (ver scripts/preparar-video.ps1).
const V = asset('video/');
const SRC = {
  poster: `${V}fondo-rutas-poster.webp`,
  posterMovil: `${V}fondo-rutas-poster-movil.webp`,
  webm: `${V}fondo-rutas-720.webm`,
  mp4: `${V}fondo-rutas-720.mp4`,
  webmHd: `${V}fondo-rutas-1080.webm`,
  mp4Hd: `${V}fondo-rutas-1080.mp4`,
  movil: `${V}fondo-rutas-movil.mp4`,
};
const MOBILE = '(max-width: 699.98px)';
const PAUSE_KEY = 'sotaquira:video-pausado';

// Conexiones lentas o "ahorro de datos": solo póster.
const lightMode = () => {
  const c = navigator.connection;
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
};
const pickSource = (video) => {
  if (window.matchMedia(MOBILE).matches) return SRC.movil;
  // 1080p solo donde se nota: pantallas que muestran más de ~1500 px reales de ancho (y sin conexión lenta).
  const c = navigator.connection;
  const hd = window.innerWidth * (window.devicePixelRatio || 1) > 1500 && !(c && /3g/.test(c.effectiveType || ''));
  const webm = video.canPlayType('video/webm; codecs="vp9"');
  if (hd) return webm ? SRC.webmHd : SRC.mp4Hd;
  return webm ? SRC.webm : SRC.mp4;
};
// Espera a que la página termine de cargar y el hilo principal esté libre antes de pedir el video.
const whenIdle = (fn) => {
  let id;
  const go = () => { id = (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(fn, { timeout: 2500 }); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  return () => { window.removeEventListener('load', go); (window.cancelIdleCallback || clearTimeout)(id); };
};

// Capa sticky: queda fija al alto de la pantalla aunque la sección sea más alta (móvil).
const Layer = styled.div`
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  > div { position: sticky; top: 0; height: 100vh; height: 100lvh; overflow: hidden; background: ${({ theme }) => theme.color.deep}; }
  picture, img, video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  video { opacity: 0; transition: opacity 1.2s ease; }
  video.on { opacity: 1; }
  /* Velo para que el texto se lea: degradados planos, sin backdrop-filter (que recalcula cada fotograma). */
  > div::after {
    content: ''; position: absolute; inset: 0;
    background:
      linear-gradient(180deg, rgb(10 18 16 / .66) 0%, rgb(10 18 16 / .1) 22%, rgb(10 18 16 / 0) 45%, rgb(10 18 16 / .78) 78%, rgb(10 18 16 / .92) 100%),
      linear-gradient(90deg, rgb(10 18 16 / .42) 0%, transparent 40%);
  }
`;
const Toggle = styled.button`
  display: inline-flex; align-items: center; gap: .45rem; height: 36px; padding: 0 .8rem 0 .65rem; border-radius: 999px; cursor: pointer;
  border: 1px solid rgb(255 255 255 / .28); background: rgb(10 18 16 / .55); color: ${({ theme }) => theme.color.warm}; font-size: .74rem; font-weight: 600;
  &:hover { border-color: ${({ theme }) => theme.color.gold}; }
  svg { width: 14px; height: 14px; fill: currentColor; }
  flex: none;
`;

// Estado compartido entre el fondo y su botón (el botón va en el flujo de la página, junto a las tarjetas).
export function useVideoPause() {
  const [userPaused, setUserPaused] = useState(() => localStorage.getItem(PAUSE_KEY) === '1');
  const toggle = () => setUserPaused((p) => { localStorage.setItem(PAUSE_KEY, p ? '0' : '1'); return !p; });
  return [userPaused, toggle];
}

// Pausa obligatoria para contenido en movimiento de más de 5 s (WCAG 2.2.2).
export function VideoToggle({ paused, onToggle }) {
  const reduced = useReducedMotion();
  if (reduced || lightMode()) return null;
  return (
    <Toggle type="button" onClick={onToggle}>
      {paused
        ? <><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>Reproducir video de fondo</>
        : <><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /></svg>Pausar video de fondo</>}
    </Toggle>
  );
}

export default function VideoBackground({ userPaused }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [src, setSrc] = useState(null);
  const [shown, setShown] = useState(false); // el primer fotograma ya está listo: se muestra sobre el póster
  const light = useState(lightMode)[0];
  const allowed = !reduced && !userPaused && !light;

  // 1) Elegir fuente solo cuando haga falta, y cambiarla si se cruza el punto de quiebre móvil/escritorio.
  useEffect(() => {
    if (!allowed || src) return undefined;
    return whenIdle(() => ref.current && setSrc(pickSource(ref.current)));
  }, [allowed, src]);
  useEffect(() => {
    const m = window.matchMedia(MOBILE);
    const onChange = () => ref.current && src && setSrc(pickSource(ref.current));
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, [src]);

  // 2) Reproducir solo si está permitido, la sección se ve y la pestaña está activa.
  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return undefined;
    let visible = true;
    const sync = () => {
      if (allowed && visible && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.05 });
    io.observe(v.closest('section') || v);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [allowed, src]);

  return (
    <>
      <Layer aria-hidden="true">
        <div>
          <picture>
            <source media={MOBILE} srcSet={SRC.posterMovil} />
            <img src={SRC.poster} alt="" fetchpriority="high" decoding="async" />
          </picture>
          <video
            ref={ref} src={src || undefined} className={shown ? 'on' : undefined}
            muted loop playsInline disablePictureInPicture disableRemotePlayback preload={src ? 'auto' : 'none'} tabIndex={-1}
            onPlaying={() => setShown(true)}
          />
        </div>
      </Layer>
    </>
  );
}
