import styled from '@emotion/styled';
import escudo from '../assets/escudo.webp';

const F = styled.footer`
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.6rem clamp(1rem, 4.5vw, 3.2rem); background: ${({ theme }) => theme.color.deep}; color: ${({ theme }) => theme.color.mist}; font-size: .85rem;
  div { display: flex; align-items: center; gap: .7rem; }
  img { height: 38px; width: auto; }
  strong { font: 400 1.1rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.warm}; }
`;

export default function Footer() {
  return (
    <F>
      <div><img src={escudo} alt="" width="40" height="38" /><span><strong>Sotaquirá</strong><br />Portal turístico · Alcaldía municipal</span></div>
      <p>Prototipo: los restaurantes de esta página son contenido de ejemplo.</p>
    </F>
  );
}
