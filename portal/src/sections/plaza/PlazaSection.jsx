import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { asset } from '@/lib/asset';
import { fetchWithProgress } from '@/lib/fetchWithProgress';
import { scrollToTarget } from '@/lib/scroller';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { mq } from '@/styles/theme';
import PlazaLoader from './PlazaLoader';
import { CHAPTERS, RAIL } from './content';

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = asset('modelo/plaza-sotaquira.glb');
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const nextPaint = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

const Section = styled.section`position: relative; z-index: 1; height: 460vh; height: 460svh;`;
const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate; background: ${({ theme }) => theme.color.bosqueDk};
  --hero: 0;
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; cursor: grab; outline: none; }
  canvas:active { cursor: grabbing; }
  canvas:focus-visible { box-shadow: inset 0 0 0 3px ${({ theme }) => theme.color.gold}; }
`;
const Velo = styled.div`
  position: absolute; inset: 0; pointer-events: none;
  background:
    linear-gradient(90deg, rgb(14 26 34 / calc(.5 - var(--hero) * .25)) 0%, rgb(14 26 34 / calc(.22 - var(--hero) * .12)) 34%, transparent 55%),
    linear-gradient(180deg, rgb(10 20 30 / .42) 0%, transparent 16%),
    radial-gradient(130% 90% at 55% 45%, transparent 62%, rgb(8 14 12 / .34) 100%);
  @media (max-width: 760px) {
    background: linear-gradient(180deg, rgb(10 20 30 / .45) 0%, transparent 18%, transparent 46%, rgb(10 18 14 / calc(.74 - var(--hero) * .3)) 100%);
  }
`;
/* Portada como la referencia: lugar, título grande, lema en cursiva y botón teja, en el tercio izquierdo. */
const Portada = styled.div`
  position: absolute; left: clamp(20px, 6.6vw, 112px); top: 17svh; width: min(40vw, 600px); color: ${({ theme }) => theme.color.marfil};
  opacity: calc(1 - var(--hero)); transform: translate3d(calc(var(--hero) * -60px), calc(var(--hero) * -40px), 0);
  filter: blur(calc(var(--hero) * 6px));
  &[data-off='true'] { pointer-events: none; }
  .mask { display: block; overflow: hidden; padding-bottom: .1em; margin-bottom: -.1em; }
  .mask > span { display: block; }
  .lugar { font: clamp(18px, 1.95vw, 32px)/1.1 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.marfilDk}; margin-left: .12em; }
  h1 { font: 400 clamp(56px, 6.2vw, 108px)/1 ${({ theme }) => theme.font.serif}; letter-spacing: -.012em; color: #FBF3DF; text-shadow: 0 3px 24px rgb(0 0 0 / .28); }
  .lema { margin: .35em 0 1.25em .1em; font: italic clamp(17px, 1.62vw, 28px)/1.2 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.marfilDk}; font-synthesis: style; }
  @media (max-width: 760px) {
    left: 20px; right: 20px; top: auto; bottom: calc(10svh + env(safe-area-inset-bottom)); width: auto;
    h1 { font-size: clamp(52px, 15vw, 78px); } .lugar, .lema { font-size: 18px; }
  }
`;
const Boton = styled.button`
  font: clamp(17px, 1.7vw, 28px)/1 ${({ theme }) => theme.font.serif}; color: #FFF6E4; cursor: pointer;
  background: linear-gradient(180deg, #C0532F, ${({ theme }) => theme.color.tejaDk}); border: 1px solid rgb(232 196 140 / .55); border-radius: 999px; padding: .62em 1.45em;
  box-shadow: 0 10px 26px rgb(80 24 8 / .35), inset 0 1px 0 rgb(255 225 180 / .35);
  transition: transform .35s ${({ theme }) => theme.ease}, box-shadow .35s;
  &:hover { transform: translateY(-2px); box-shadow: 0 16px 32px rgb(80 24 8 / .42), inset 0 1px 0 rgb(255 225 180 / .45); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.gold}; outline-offset: 3px; }
`;
const Chapter = styled.article`
  position: absolute; bottom: 14svh; width: min(420px, 38vw); padding: 26px 28px 22px; color: ${({ theme }) => theme.color.marfil};
  ${({ side }) => (side === 'right' ? 'right: clamp(20px, 6vw, 100px);' : 'left: clamp(20px, 6.6vw, 112px);')}
  background: linear-gradient(160deg, rgb(24 46 35 / .86), rgb(18 33 26 / .78)); border: 1px solid rgb(194 162 104 / .45); border-radius: 18px;
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
  opacity: var(--v, 0); transform: translate3d(0, calc((1 - var(--v, 0)) * 40px), 0); visibility: var(--vis, hidden);
  .numero { font: 600 12px/1 ${({ theme }) => theme.font.sans}; letter-spacing: .18em; text-transform: uppercase; color: #C2A268; }
  h2 { margin: .45em 0 .4em; font: 400 clamp(26px, 2.6vw, 40px)/1.08 ${({ theme }) => theme.font.serif}; }
  p { margin-bottom: .7em; color: #E9E1CF; }
  .ejemplo { font-size: 12.5px; color: #D8C497; margin: 0; }
  .ejemplo::before { content: '◆ '; color: #C2A268; }
  @media (max-width: 760px) { left: 14px; right: 14px; bottom: calc(18px + env(safe-area-inset-bottom)); width: auto; padding: 18px 18px 14px; h2 { font-size: 25px; } p { font-size: 15px; } }
`;
const Rail = styled.div`
  position: absolute; right: clamp(14px, 2vw, 30px); top: 50%; transform: translateY(-50%); display: grid; gap: 14px;
  button { width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid ${({ theme }) => theme.color.marfil}; background: transparent; padding: 0; cursor: pointer; transition: background .3s, transform .3s; }
  button[aria-current='true'] { background: #C2A268; border-color: #C2A268; transform: scale(1.25); }
  /* Zona táctil ampliada sin cambiar el tamaño visual */
  button { position: relative; } button::before { content: ''; position: absolute; inset: -10px; }
`;
const Hint = styled.div`
  position: absolute; left: 50%; bottom: 26px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none;
  font: 600 12px/1 ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase; color: ${({ theme }) => theme.color.marfil};
  opacity: calc(.85 - var(--hero) * 1.6);
  span { width: 22px; height: 34px; border: 1.5px solid currentColor; border-radius: 12px; position: relative; }
  span::after { content: ''; position: absolute; left: 50%; top: 7px; width: 3px; height: 7px; margin-left: -1.5px; border-radius: 2px; background: #C2A268; animation: rueda 1.8s ease-in-out infinite; }
  @keyframes rueda { 0% { transform: translateY(0); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(12px); opacity: 0; } }
  @media (max-width: 760px) { display: none; }
`;
const ResetView = styled.button`
  position: absolute; right: clamp(14px, 2vw, 30px); bottom: 22px; font: 600 13px/1 ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.marfil};
  background: rgb(22 41 31 / .72); border: 1px solid rgb(194 162 104 / .5); border-radius: 999px; padding: 10px 14px; cursor: pointer; backdrop-filter: blur(6px);
  ${mq.reduce} { backdrop-filter: none; }
  @media (max-width: 760px) { top: calc(${({ theme }) => theme.navH} + 8px); bottom: auto; right: 12px; padding: 8px 12px; }
`;

export default function PlazaSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const chaptersRef = useRef([]);
  const railRef = useRef([]);
  const reduced = useReducedMotion();
  const [load, setLoad] = useState({ stage: 1, fill: [0, 0, 0], done: false, error: null });
  const [heroHidden, setHeroHidden] = useState(false);

  // Escribe el estado del recorrido directo en el DOM (sin re-render de React por fotograma).
  const onOverlay = useCallback((p) => {
    const stage = stageRef.current;
    if (!stage) return;
    const hero = smoothstep(0, 0.16, p);
    stage.style.setProperty('--hero', hero.toFixed(4));
    setHeroHidden((h) => (h === hero > 0.6 ? h : hero > 0.6));
    CHAPTERS.forEach((c, i) => {
      const el = chaptersRef.current[i];
      if (!el) return;
      const v = smoothstep(c.from, c.from + 0.06, p) * (1 - smoothstep(c.to - 0.06, c.to, p));
      el.style.setProperty('--v', v.toFixed(4));
      el.style.setProperty('--vis', v > 0.01 ? 'visible' : 'hidden');
    });
    RAIL.forEach((r, i) => {
      const next = RAIL[i + 1]?.at ?? 1.01;
      railRef.current[i]?.setAttribute('aria-current', String(p >= r.at - 0.02 && p < next - 0.02));
    });
  }, []);

  // Carga: three.js y el modelo se piden en paralelo; cada tramo del cargador avanza con un hecho real.
  useEffect(() => {
    let cancelled = false;
    let scene = null;
    const fill = [0, 0, 0];
    const update = (patch) => !cancelled && setLoad((s) => ({ ...s, ...patch, fill: [...fill] }));
    (async () => {
      try {
        const modulePromise = import('./scene/PlazaScene');
        // Versión de doble clic (file://): el modelo viene incrustado en el HTML.
        const data = window.__GLB_B64
          ? Uint8Array.from(atob(window.__GLB_B64), (c) => c.charCodeAt(0)).buffer
          : await fetchWithProgress(MODEL_URL, (f) => { fill[0] = f; update({}); });
        fill[0] = 1; update({ stage: 2 });
        await nextPaint();
        const { default: PlazaScene } = await modulePromise;
        if (cancelled) return;
        scene = new PlazaScene(canvasRef.current, { reducedMotion: reduced, onOverlay });
        await scene.parse(data);
        if (cancelled) { scene.dispose(); return; }
        sceneRef.current = scene;
        fill[1] = 1; update({ stage: 3 });
        await nextPaint();
        scene.ready = true;
        scene.setProgress(ScrollTrigger.getById('plaza')?.progress ?? 0);
        scene.state.smoothP = scene.state.p;
        scene.renderOnce();                       // primer fotograma con el modelo
        await nextPaint();
        fill[2] = 1; update({ done: true });
        window.__plazaLista = true;
        window.dispatchEvent(new CustomEvent('sotaquira:plaza-lista'));
      } catch (error) {
        console.error(error);
        update({ error: error.message });
      }
    })();
    return () => { cancelled = true; sceneRef.current = null; scene?.dispose(); };
    // La escena se crea una sola vez; el movimiento reducido se aplica en vivo abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (sceneRef.current) { sceneRef.current.reducedMotion = reduced; sceneRef.current.renderOnce(); } }, [reduced, load.done]);

  // Scroll → progreso del recorrido. Render solo mientras la sección está en pantalla (un único ticker GSAP).
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        id: 'plaza', trigger: sectionRef.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => sceneRef.current?.setProgress(self.progress),
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!load.done) return undefined;
    let visible = true;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden && !sceneRef.current?.reducedMotion) sceneRef.current?.frame(dt);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); if (visible) sceneRef.current?.renderOnce(); });
    io.observe(sectionRef.current);
    gsap.ticker.add(tick);
    const ro = new ResizeObserver(() => sceneRef.current?.resize());
    ro.observe(stageRef.current);
    return () => { gsap.ticker.remove(tick); io.disconnect(); ro.disconnect(); };
  }, [load.done]);

  // Entrada de la portada cuando el modelo ya está a la vista.
  useLayoutEffect(() => {
    if (!load.done) return undefined;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
          .from('[data-rise]', { yPercent: 110, opacity: 0, stagger: 0.12 }, 0.15)
          .from('[data-fade]', { y: 20, opacity: 0, stagger: 0.1, duration: 1 }, 0.45);
      });
    }, stageRef);
    return () => ctx.revert();
  }, [load.done]);

  // Arrastrar o flechas: girar alrededor del foco actual.
  const drag = useRef(null);
  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, yaw: sceneRef.current?.state.yawTarget ?? 0, pitch: sceneRef.current?.state.pitchTarget ?? 0, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const scale = 4.2 / Math.max(window.innerWidth, 600);
    sceneRef.current?.orbitTo(d.yaw - (e.clientX - d.x) * scale, d.pitch + (e.clientY - d.y) * scale * 0.6);
    if (sceneRef.current?.reducedMotion) sceneRef.current.renderOnce();
  };
  const endDrag = () => { drag.current = null; };
  const onKeyDown = (e) => {
    const s = sceneRef.current;
    if (!s) return;
    const step = 0.12;
    if (e.key === 'ArrowLeft') s.orbitBy(-step, 0);
    else if (e.key === 'ArrowRight') s.orbitBy(step, 0);
    else if (e.key === 'ArrowUp') s.orbitBy(0, step * 0.5);
    else if (e.key === 'ArrowDown') s.orbitBy(0, -step * 0.5);
    else if (e.key === 'Home' || e.key === '0') s.resetView();
    else return;
    e.preventDefault();
    if (s.reducedMotion) s.renderOnce();
  };

  const goTo = (at) => {
    const st = ScrollTrigger.getById('plaza');
    if (st) scrollToTarget(st.start + (st.end - st.start) * at);
  };

  return (
    <Section ref={sectionRef} aria-label="La plaza de Sotaquirá en 3D">
      <Stage ref={stageRef}>
        <canvas
          ref={canvasRef} tabIndex={0}
          aria-label="Plaza de Sotaquirá en 3D. Arrastra o usa las flechas para girar; desplázate para acercarte a los Corceles de la Libertad. Tecla Inicio para la vista inicial."
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onKeyDown={onKeyDown}
        />
        <Velo aria-hidden="true" />

        <Portada data-off={heroHidden}>
          <p className="lugar mask"><span data-rise>Boyacá, Colombia</span></p>
          <h1 className="mask"><span data-rise>Sotaquirá</span></h1>
          <p className="lema" data-fade>Entre montañas, historia y tradición</p>
          <div data-fade><Boton type="button" onClick={() => goTo(0.5)} tabIndex={heroHidden ? -1 : 0}>Explorar Sotaquirá</Boton></div>
        </Portada>

        {CHAPTERS.map((c, i) => (
          <Chapter key={c.id} side={c.side} ref={(el) => { chaptersRef.current[i] = el; }}>
            <p className="numero">{c.kicker}</p>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            <p className="ejemplo">Contenido de ejemplo · texto provisional para validar con la Alcaldía.</p>
          </Chapter>
        ))}

        <Rail aria-label="Capítulos del recorrido">
          {RAIL.map((r, i) => (
            <button key={r.label} type="button" aria-label={r.label} aria-current={i === 0} ref={(el) => { railRef.current[i] = el; }} onClick={() => goTo(r.at)} />
          ))}
        </Rail>
        <Hint aria-hidden="true"><span />Desliza para acercarte</Hint>
        <ResetView type="button" onClick={() => { sceneRef.current?.resetView(); sceneRef.current?.renderOnce(); }}>Vista inicial</ResetView>

        <PlazaLoader stage={load.stage} fill={load.fill} done={load.done} error={load.error} />
        <p className="sr-only">Modelo 3D: reconstrucción artística de la plaza, no un levantamiento exacto.</p>
      </Stage>
    </Section>
  );
}
