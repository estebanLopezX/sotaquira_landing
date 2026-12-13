import styled from '@emotion/styled';

export const goldButton = (t) => `
  display: inline-flex; align-items: center; gap: .55rem; padding: .7rem 1.35rem; border-radius: 999px; border: 0; cursor: pointer;
  font: 800 .8rem ${t.font.poster}; font-stretch: 96%; letter-spacing: .07em; text-transform: uppercase;
  text-decoration: none; color: ${t.color.cocoaDk}; white-space: nowrap;
  background: linear-gradient(180deg, #E6C14E, ${t.color.mustard}); box-shadow: 0 6px 16px rgb(0 0 0 / .3);
  transition: transform .3s ${t.ease}, filter .3s;
  &:hover { transform: translateY(-2px); filter: brightness(1.08); }
`;
export const GoldLink = styled.a`${({ theme }) => goldButton(theme)}`;
export const GoldButton = styled.button`${({ theme }) => goldButton(theme)}`;
