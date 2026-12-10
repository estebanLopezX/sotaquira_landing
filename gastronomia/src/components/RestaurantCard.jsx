import { forwardRef } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import CardArt from './CardArt';
import { categoryById } from '../data/restaurants';
import { ArrowRight, Pin, Storefront } from './Icons';

const appear = keyframes`from { opacity: 0; transform: translateY(26px) scale(.98); } to { opacity: 1; transform: none; }`;

const Card = styled.article`
  position: relative; display: flex; flex-direction: column; background: #FFFDF8; border-radius: ${({ theme }) => theme.radius};
  box-shadow: 0 1px 0 rgb(42 33 24 / .06), 0 10px 26px -12px rgb(42 33 24 / .35); overflow: hidden;
  animation: ${appear} .6s ${({ theme }) => theme.ease} both; animation-delay: ${({ delay }) => delay}ms;
  transition: transform .3s ${({ theme }) => theme.ease}, box-shadow .3s;
  &:hover { transform: translateY(-4px); box-shadow: 0 1px 0 rgb(42 33 24 / .06), 0 18px 34px -14px rgb(42 33 24 / .45); }
  &:focus-within { box-shadow: 0 0 0 2px ${({ theme }) => theme.color.gold}, 0 18px 34px -14px rgb(42 33 24 / .45); }
`;
const Media = styled.div`
  position: relative; aspect-ratio: 16 / 9; background: ${({ theme }) => theme.color.creamDk};
  img, svg { width: 100%; height: 100%; object-fit: cover; }
`;
export const ExampleTag = styled.span`
  position: absolute; top: .6rem; left: .6rem; padding: .18rem .55rem; border-radius: 999px;
  font-size: .68rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
  background: rgb(255 253 248 / .92); color: ${({ theme }) => theme.color.terracotta}; border: 1px dashed currentColor;
`;
const Body = styled.div`
  display: flex; flex-direction: column; gap: .35rem; padding: .9rem 1rem 1rem; flex: 1;
  h3 { font: 700 1.02rem/1.25 ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.ink}; }
  .meta { display: flex; align-items: center; gap: .4rem; font-size: .84rem; color: ${({ theme }) => theme.color.inkSoft}; }
  .meta svg { flex: none; color: ${({ theme }) => theme.color.gold}; }
`;
const More = styled.button`
  margin-top: auto; align-self: flex-start; display: inline-flex; align-items: center; gap: .45rem;
  padding: .55rem 0 0; border: 0; background: none; cursor: pointer; font-weight: 600; font-size: .88rem; color: ${({ theme }) => theme.color.paramo};
  svg:first-of-type { color: ${({ theme }) => theme.color.gold}; }
  svg:last-of-type { transition: transform .3s ${({ theme }) => theme.ease}; }
  &:hover svg:last-of-type { transform: translateX(4px); }
  /* Toda la tarjeta responde al clic, pero el único control enfocable es este botón. */
  &::after { content: ''; position: absolute; inset: 0; }
`;

const RestaurantCard = forwardRef(function RestaurantCard({ r, index, setSize, delay, onOpen }, ref) {
  const cat = categoryById[r.category];
  const CatIcon = cat.icon;
  return (
    <Card aria-posinset={index + 1} aria-setsize={setSize ?? -1} aria-labelledby={`${r.id}-name`} delay={delay}>
      <Media>
        {r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <CardArt category={r.category} seed={Number(r.id.slice(1))} />}
        {r.example && <ExampleTag>Ejemplo</ExampleTag>}
      </Media>
      <Body>
        <h3 id={`${r.id}-name`}>{r.name}</h3>
        <p className="meta"><CatIcon size={16} />{cat.label}</p>
        <p className="meta"><Pin size={16} />{r.sector}</p>
        <More ref={ref} type="button" onClick={() => onOpen(r)} aria-haspopup="dialog">
          <Storefront size={17} />Ver restaurante<ArrowRight size={15} />
          <span className="sr-only">: {r.name}</span>
        </More>
      </Body>
    </Card>
  );
});
export default RestaurantCard;
