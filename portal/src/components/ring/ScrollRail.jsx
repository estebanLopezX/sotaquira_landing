import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from '@/components/ui/Icons';

gsap.registerPlugin(ScrollTrigger);

const Rail = styled.div`
  position: absolute; z-index: 6; right: clamp(.8rem, 1.8vw, 1.8rem); top: 50%; transform: translateY(-50%); display: none; flex-direction: column; align-items: center; gap: .9rem;
  @media (min-width: 1100px) and (min-height: 640px) { display: flex; }
`;
const Line = styled.div`position: relative; width: 2px; height: clamp(90px, 20svh, 170px); background: rgb(246 247 244 / .3); border-radius: 2px; overflow: hidden;
  span { position: absolute; inset: 0; background: ${({ theme }) => theme.color.gold}; transform: scaleY(0); transform-origin: top; }`;
const Hint = styled.span`color: ${({ theme }) => theme.color.warm}; opacity: .85; animation: bob 1.8s ease-in-out infinite; @keyframes bob { 50% { transform: translateY(5px); } }`;

/** Riel vertical: progreso de scroll (línea dorada) + un punto por alojamiento. */
export default function ScrollRail({ sectionRef }) {
  const fill = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(fill.current, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: true } });
    }, sectionRef);
    return () => ctx.revert();
  }, [sectionRef]);
  return (
    <Rail>
      <Line aria-hidden="true"><span ref={fill} /></Line>
      <Hint aria-hidden="true"><ChevronDown /></Hint>
    </Rail>
  );
}
