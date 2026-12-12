import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { goToSection } from '@/lib/scroller';
import { ArrowRight } from '@/components/ui/Icons';

const Wrap = styled.div`
  grid-area: title; align-self: start; display: flex; justify-content: space-between; gap: 1rem;
  padding: clamp(.6rem, 3svh, 2.2rem) clamp(1rem, 4.5vw, 3.2rem) 0 clamp(.25rem, 1.5vw, 1.2rem);
  ${mq.tablet} { padding-left: clamp(.5rem, 2vw, 1.6rem); }
`;
const H1 = styled.h2`font-weight: 400; font-family: ${({ theme }) => theme.font.serif}; line-height: 1.05;`;
const Mask = styled.span`display: block; overflow: hidden; padding-bottom: .14em; margin-bottom: -.14em;`;
const Kicker = styled(Mask)`font-size: clamp(1.05rem, 2.5vw, 2.35rem); text-shadow: 0 2px 14px rgb(0 0 0 / .55);`;
const Gold = styled(Mask)`
  font-size: clamp(2.9rem, 7.2vw, 6.6rem); line-height: 1.02;
  span { display: block; background: linear-gradient(180deg, #c4d4ff 8%, ${({ theme }) => theme.color.goldLt} 38%, #64097b 85%); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 4px 12px rgb(0 0 0 / .45)); }
`;
const Sub = styled.p`margin-top: .7rem; max-width: 26ch; font-size: clamp(.95rem, 1.75vw, 1.6rem); line-height: 1.3; text-shadow: 0 2px 12px rgb(0 0 0 / .6);`;
const Note = styled.p`margin-top: .45rem; font-size: .74rem; letter-spacing: .04em; color: ${({ theme }) => theme.color.goldLt}; text-shadow: 0 1px 8px rgb(0 0 0 / .6); @media (max-height: 640px) { display: none; }`;
const Quote = styled.p`
  display: none; align-self: flex-start; max-width: 14ch; margin-top: .6rem; text-align: left; transform: rotate(-8deg);
  font: 600 clamp(1.4rem, 2.6vw, 2.5rem)/1.05 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.goldLt}; text-shadow: 0 2px 12px rgb(0 0 0 / .6);
  ${mq.tablet} { display: block; }  
`;

/* Botón secundario (borde dorado, sin relleno): se distingue del dorado sólido de «Descubrir evento». */
const Skip = styled.a`
  display: inline-flex; align-items: center; gap: .45rem; margin-top: clamp(.45rem, 1.4svh, .9rem); padding: .4rem .95rem .4rem 1.05rem;
  border: 1.5px solid ${({ theme }) => theme.color.gold}; border-radius: 999px; background: rgb(20 33 31 / .45); backdrop-filter: blur(6px);
  font: 600 .82rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.goldLt}; text-decoration: none; white-space: nowrap;
  transition: background .3s, color .3s, transform .3s ${({ theme }) => theme.ease};
  &:hover { background: rgb(201 162 39 / .2); color: ${({ theme }) => theme.color.warm}; transform: translateX(2px); }
`;

export default function HeroTitle() {
  return (
    <Wrap data-anim="title">
      <div>
        <H1>
          <Kicker><span data-mask style={{ display: 'block' }}>Lo que está pasando en</span></Kicker>
          <Gold><span data-mask>Sotaquirá</span></Gold>
        </H1>
        <Sub data-fade>Tradiciones, encuentros y momentos que vale la pena vivir</Sub>
        <Note data-fade>Agenda de ejemplo · fechas por confirmar con la Alcaldía</Note>
        <div data-fade>
          <Skip href="#dormir" aria-label="Saltar eventos e ir a Dónde dormir"
            onClick={(e) => { e.preventDefault(); goToSection('dormir', { focus: true }); }}>
            Saltar eventos <ArrowRight size={16} />
          </Skip>
        </div>
      </div>
      <Quote data-fade aria-hidden="true">¡La cultura también es nuestro paisaje!</Quote>
    </Wrap>
  );
}
