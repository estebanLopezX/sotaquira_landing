import { useRef } from 'react';
import { formatCop } from '../data';
import { AMENITIES } from './amenities';
import { ArrowRight, HomeHeart, Pin } from '@/components/ui/Icons';
import { PrimaryButton } from '@/components/ui/Actions';
import { Card, Kicker, Name, Location, Summary, Services, Footer, Rate, useReveal } from '@/components/ring/DetailCard';

/* Ficha del alojamiento elegido. Estilos compartidos con Gastronomía: components/ring/DetailCard.jsx. */
/** Una sola ficha dinámica: se remonta con `key` y entra con una breve secuencia (sin animación con movimiento reducido). */
export default function StayDetail({ lodging, onOpen, openRef, onPrefetch }) {
  const ref = useRef(null);
  useReveal(ref);

  return (
    <Card ref={ref} aria-live="polite" aria-label={`Alojamiento seleccionado: ${lodging.name}`}>
      <Kicker data-reveal>{lodging.type}</Kicker>
      <Name data-reveal id={`ficha-${lodging.id}`}>{lodging.name}</Name>
      <Location data-reveal><Pin /> {lodging.location}</Location>
      {lodging.summary && <Summary data-reveal>{lodging.summary}</Summary>}
      <Services data-reveal aria-label="Servicios">
        {lodging.amenities.map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
      </Services>
      <Footer data-reveal>
        {lodging.price
          ? <Rate><small>Desde</small><strong>${formatCop(lodging.price)} COP / noche</strong></Rate>
          : <Rate><small>Fuente: guía SITUR Sotaquirá</small><strong>Tarifa por confirmar</strong></Rate>}
        <PrimaryButton ref={openRef} type="button" onClick={onOpen} onPointerEnter={onPrefetch} onFocus={onPrefetch} aria-haspopup="dialog" aria-describedby={`ficha-${lodging.id}`}><HomeHeart />Conocer alojamiento<ArrowRight /></PrimaryButton>
      </Footer>
    </Card>
  );
}
