import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { asset } from '@/lib/asset';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { setNavTone } from '@/lib/navTone';
import { mq, posterType } from '@/styles/theme';
import Trail from './Trail';
import DigitRoll from './DigitRoll';
import { imgResp } from '@/lib/fotosPrueba';

gsap.registerPlugin(ScrollTrigger);

/*
 * Transición entre secciones, inspirada en el recorrido por estados de un sitio de viajes:
 * 1. Sube un telón de papel con silueta de montañas (scroll natural, sin JavaScript).
 * 2. Con el escenario fijo: el caballo viajero avanza, el número de parada rueda y el sendero
 *    se dibuja hasta la siguiente parada ("Rumbo a…").
 * 3. Llega la postal de la siguiente sección y crece hasta ocupar toda la pantalla, con su título.
 * 4. Al soltar el escenario, la postal se funde y aparece la sección real, que ya está fija debajo
 *    (el contenedor se solapa una pantalla con ella: margin-bottom -100svh).
 *
 * Todo se anima con transform/opacity (compositor); el único repintado es el radio de la postal.
 */
const LEN = 260; // alto total en svh: 100 de telón + 160 de escenario fijo

const Wrap = styled.div`
  position: relative; z-index: 3; height: ${LEN}vh; height: ${LEN}svh; margin-bottom: -100vh; margin-bottom: -100svh; pointer-events: none;
  &[data-static='true'] { height: auto; margin-bottom: 0; }
`;
const Ridge = styled.svg`
  position: absolute; left: 0; width: 100%; bottom: 100%; height: clamp(40px, 9vw, 120px); margin-bottom: -1px; display: block;
  path { fill: ${({ theme }) => theme.color.paper}; }
`;
const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate;
  background: ${({ theme }) => theme.color.paper}; color: ${({ theme }) => theme.color.cocoa};
  [data-static='true'] > & { position: relative; height: auto; min-height: 60svh; padding: 4rem 1rem 3rem; }
`;
const Topo = styled.div`
  position: absolute; inset: -8% -4%; background: url(${asset('img/comun/topografia.svg')}) center / cover no-repeat; opacity: .5; will-change: transform;
`;
const Paper = styled.div`
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(120% 80% at 50% 46%, transparent 40%, rgb(150 112 70 / .22) 100%);
`;
const Center = styled.div`
  position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%); display: grid; justify-items: center; text-align: center; width: min(92vw, 640px);
  [data-static='true'] & { position: relative; left: auto; top: auto; transform: none; margin: 0 auto; }
`;
const Traveler = styled.div`
  position: relative; height: clamp(170px, 34svh, 340px); aspect-ratio: 880 / 1199; will-change: transform;
  img { position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; animation: trote 1.1s ease-in-out infinite; transform-origin: 50% 100%; }
  &::after { content: ''; position: absolute; left: 6%; right: 6%; bottom: -4%; height: 12%; border-radius: 50%; background: radial-gradient(closest-side, rgb(60 40 20 / .45), transparent); }
  @keyframes trote { 50% { transform: translateY(-1.6%) rotate(-.6deg); } }
  ${mq.reduce} { img { animation: none; } }
`;
const Counter = styled.div`
  margin-top: clamp(.6rem, 2svh, 1.2rem); display: grid; justify-items: center; gap: .2rem;
  .num { ${({ theme }) => posterType(theme)} font-size: clamp(3.4rem, 8vw, 6.4rem); line-height: 1; font-variant-numeric: tabular-nums; color: ${({ theme }) => theme.color.cocoa}; }
  .to { display: flex; align-items: center; gap: .5rem; font: 700 .72rem ${({ theme }) => theme.font.sans}; letter-spacing: .22em; text-transform: uppercase; color: ${({ theme }) => theme.color.inkSoft}; }
  .to b { font: 600 1.6rem/1 ${({ theme }) => theme.font.script}; letter-spacing: 0; text-transform: none; color: ${({ theme }) => theme.color.terracotta}; }
  .to::before, .to::after { content: ''; width: 22px; height: 1px; background: currentColor; opacity: .5; }
`;
const TrailBox = styled.div`
  position: absolute; left: 50%; bottom: clamp(1.2rem, 6svh, 3.6rem); transform: translateX(-50%); width: min(92vw, 980px);
  [data-static='true'] & { position: relative; left: auto; bottom: auto; transform: none; margin: 2rem auto 0; }
`;
const Card = styled.div`
  position: absolute; inset: 0; z-index: 5; overflow: hidden; border-radius: 34px; will-change: transform; transform-origin: 50% 50%;
  background: ${({ theme }) => theme.color.deep}; visibility: hidden;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; will-change: transform; }
  &::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgb(8 16 14 / .55) 0%, rgb(8 16 14 / .1) 30%, rgb(8 16 14 / .25) 60%, rgb(8 16 14 / .75) 100%); }
`;
// El marco de papel de la postal es una capa aparte: se desvanece con opacity (sin repintar sombras).
const Frame = styled.div`
  position: absolute; inset: calc(-1 * clamp(18px, 2.6vw, 40px)); z-index: 4; border-radius: 44px; background: #FFFDF8; visibility: hidden; will-change: transform;
  box-shadow: 0 40px 80px -20px rgb(60 36 16 / .55);
`;
const CardText = styled.div`
  position: absolute; inset: 0; z-index: 2; display: grid; place-content: center; justify-items: center; text-align: center; padding: 0 6vw; color: ${({ theme }) => theme.color.warm};
  small { font: 700 clamp(.7rem, 1.1vw, .95rem) ${({ theme }) => theme.font.sans}; letter-spacing: .3em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; }
  strong { display: block; margin-top: .25em; ${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(3rem, 11vw, 11rem); }
  span { margin-top: .5em; font: 600 clamp(1.3rem, 2.6vw, 2.4rem)/1.1 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.goldLt}; text-shadow: 0 2px 12px rgb(0 0 0 / .5); }
`;

const RIDGE = 'M0 120 L0 78 C 60 70 110 40 170 46 C 230 52 260 88 330 80 C 400 72 430 18 520 22 C 610 26 640 74 720 70 C 800 66 830 34 900 36 C 980 38 1010 84 1090 80 C 1170 76 1200 40 1270 44 C 1340 48 1370 76 1440 72 L1440 120 Z';

export default function RouteTransition({ from, to, sections }) {
  const wrap = useRef(null);
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const fromIndex = sections.indexOf(from);
  const toIndex = sections.indexOf(to);

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(stage);
      const mm = gsap.matchMedia();
      mm.add({ portrait: '(max-aspect-ratio: 9/10)', landscape: '(min-aspect-ratio: 9/10)' }, ({ conditions }) => {
        const s0 = conditions.portrait ? 0.62 : 0.36;   // tamaño de la postal antes de crecer
        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        // 1) Viaje: caballo, número y sendero.
        tl.fromTo(q('[data-traveler]'), { xPercent: -55, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 2.6, ease: 'power2.out' }, 0)
          .fromTo(q('[data-to]'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'power2.out' }, 0.6)
          .fromTo(q('[data-roll]'), { '--roll': 0 }, { '--roll': 1, duration: 2.4, ease: 'power3.inOut' }, 0.4)
          .fromTo(q('[data-trail-progress]'), { '--t': 0 }, { '--t': 1, duration: 3, ease: 'power1.inOut' }, 0.2)
          .fromTo(q('[data-topo]'), { yPercent: 3 }, { yPercent: -4, duration: 10 }, 0)
          .fromTo(q('[data-paper]'), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 0)
        // 2) Llega la postal desde abajo, inclinada.
          .fromTo([q('[data-card]'), q('[data-frame]')], { visibility: 'visible', y: '75vh', rotation: -9, scale: s0 }, { y: 0, rotation: -4, duration: 2.4, ease: 'power3.out' }, 2.8)
          .fromTo(q('[data-card] img'), { scale: 1.35 }, { scale: 1.2, duration: 2.4 }, 2.8)
        // 3) La postal crece hasta ocupar la pantalla; el viaje se despide.
          .to([q('[data-card]'), q('[data-frame]')], { scale: 1, rotation: 0, duration: 3.6, ease: 'power2.inOut' }, 5.4)
          .to(q('[data-card]'), { borderRadius: 0, duration: 1.2, ease: 'power1.in' }, 7.8)
          .to(q('[data-frame]'), { opacity: 0, duration: 1.6 }, 7)
          .to(q('[data-card] img'), { scale: 1, duration: 3.6, ease: 'power2.inOut' }, 5.4)
          .fromTo(q('[data-card-text]'), { scale: 0.86 }, { scale: 1, duration: 3.6, ease: 'power2.inOut' }, 5.4)
          .to([q('[data-center]'), q('[data-trail]')], { opacity: 0, scale: 0.94, duration: 1.6, ease: 'power1.in' }, 5.6)
          .to({}, { duration: 1 }); // pausa con la postal a pantalla completa

        ScrollTrigger.create({
          trigger: wrap.current, start: 'top top', end: 'bottom bottom', scrub: true, animation: tl,
          onUpdate: (self) => setNavTone(to.id, self.progress < 0.8 ? 'dark' : 'light'),
          onLeave: () => { setNavTone(to.id, 'light'); gsap.to(stage.current, { autoAlpha: 0, duration: 0.5, ease: 'power2.out', overwrite: true }); },
          onEnterBack: () => gsap.to(stage.current, { autoAlpha: 1, duration: 0.25, overwrite: true }),
          // Al subir por encima del inicio, la barra vuelve a claro (antes quedaba oscura sobre la sección anterior).
          onLeaveBack: () => setNavTone(to.id, 'light'),
        });
        // Mientras sube el telón (antes de fijarse), la barra ya va sobre papel claro.
        ScrollTrigger.create({
          trigger: wrap.current, start: 'top 48px', end: 'top top',
          onToggle: (self) => setNavTone(`${to.id}-telon`, self.isActive ? 'dark' : 'light'),
        });
        return () => { setNavTone(to.id, 'light'); setNavTone(`${to.id}-telon`, 'light'); };
      });
    }, wrap);
    return () => ctx.revert();
  }, [reduced, to.id]);

  return (
    <Wrap ref={wrap} data-static={reduced} aria-hidden="true" data-transition={to.id}>
      <Ridge viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false"><path d={RIDGE} /></Ridge>
      <Stage ref={stage}>
        <Topo data-topo />
        <Paper data-paper />
        <Center data-center>
          <Traveler data-traveler>
            <img src={asset('img/hospedaje/caballo-mochila.webp')} alt="" width="880" height="1199" loading="lazy" decoding="async" />
          </Traveler>
          <Counter>
            <span className="num"><DigitRoll from={from.number} to={to.number} static={reduced} /></span>
            <span className="to" data-to>Rumbo a <b>{to.label}</b></span>
          </Counter>
        </Center>
        <TrailBox data-trail><Trail sections={sections} from={fromIndex} to={toIndex} static={reduced} /></TrailBox>
        {!reduced && (
          <>
            <Frame data-frame />
            <Card data-card>
              <img src={to.preview} {...imgResp(to.preview, '(max-width: 700px) 80vw, 520px')} alt="" loading="lazy" decoding="async" />
              <CardText data-card-text>
                <small>Parada {to.number}</small>
                <strong>{to.label}</strong>
                <span>{to.title}</span>
              </CardText>
            </Card>
          </>
        )}
      </Stage>
    </Wrap>
  );
}
