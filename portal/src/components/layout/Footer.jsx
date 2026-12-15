import styled from '@emotion/styled';
import { asset } from '@/lib/asset';
import { FOTOS_PRUEBA } from '@/lib/fotosPrueba';

const F = styled.footer`
  position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 1.8rem clamp(1rem, 4.5vw, 3.2rem); background: ${({ theme }) => theme.color.deep}; color: ${({ theme }) => theme.color.mist}; font-size: .85rem;
  div { display: flex; align-items: center; gap: .7rem; }
  img { height: 40px; width: auto; }
  strong { font: 400 1.1rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.warm}; }
  p { max-width: 62ch; }
`;

export default function Footer() {
  return (
    <F>
      <div><img src={asset('img/comun/escudo.webp')} alt="" width="41" height="40" loading="lazy" /><span><strong>Sotaquirá</strong><br />Portal turístico · Alcaldía municipal</span></div>
      <p>Alojamientos y restaurantes según la guía SITUR Sotaquirá. Horarios, tarifas y fechas por confirmar con cada establecimiento
        y con la Alcaldía. El modelo 3D de la plaza es una reconstrucción artística.
        {FOTOS_PRUEBA && ' Fotos de Eventos, Dónde dormir y Gastronomía: imágenes de prueba de Unsplash, no corresponden a Sotaquirá ni a los establecimientos.'}</p>
    </F>
  );
}
