import PlaceSheet from '@/components/place/PlaceSheet';
import LocationBlock from '@/components/place/LocationBlock';
import { formatPhone, mapsSearchHref, telHref } from '@/components/place/placeLinks';
import { Clock, Phone, Pot, Route, Tag, Leaf } from '@/components/ui/Icons';
import { PRICE_LABEL } from './data';
import { FOTOS_PRUEBA } from '@/lib/fotosPrueba';

const PENDING = 'Por confirmar';
const where = (r) => (r.sector === 'Sotaquirá' ? 'Sotaquirá, Boyacá' : `${r.sector}, Sotaquirá`);

/**
 * Ficha de un restaurante: Qué probar · Horarios y contacto · Ubicación (misma estructura que los alojamientos).
 * Acción principal: «Llamar» si la guía trae teléfono; si no, «Ver en Google Maps» (búsqueda por nombre).
 */
export function toRestaurantPlace(r) {
  const maps = { label: 'Ver en Google Maps', href: mapsSearchHref(r.name), icon: <Route /> };
  const primary = r.phone ? { label: 'Llamar al restaurante', href: telHref(r.phone), icon: <Phone /> } : maps;
  const dishes = (r.gallery || []).filter((p) => p.kind === 'plato').length;

  return {
    id: r.id, section: 'Gastronomía', type: [r.kind, r.category].filter(Boolean).join(' · '), name: r.name, location: where(r), lead: r.description,
    gallery: r.gallery?.length ? r.gallery : [{ src: r.photo, thumb: r.photo, alt: r.photoAlt || r.name, kind: 'plato' }],
    facts: [
      { icon: <Pot />, label: 'Especialidad', value: r.dish },
      { icon: <Clock />, label: 'Horario', value: r.hours || PENDING, pending: !r.hours },
      { icon: <Tag />, label: 'Precios', value: r.price ? PRICE_LABEL[r.price] : PENDING, pending: !r.price },
    ].filter((f) => f.value),
    primary,
    secondary: primary === maps ? null : maps,
    actionNote: r.phone ? null : 'La guía SITUR no trae teléfono de este restaurante: contacto por confirmar.',
    source: FOTOS_PRUEBA
      ? 'Información: guía SITUR Sotaquirá turística y cultural. Fotos de prueba (Unsplash): no corresponden a este lugar.'
      : 'Información y fotos: guía SITUR Sotaquirá turística y cultural.',
    blocks: [
      {
        id: 'probar', title: 'Qué probar', body: (
          <>
            {r.tryList?.length > 0 && <ul className="rows">{r.tryList.map((t) => <li key={t}><Pot /><span>{t}</span></li>)}</ul>}
            {r.extras?.length > 0 && <ul className="chips" aria-label="También ofrece">{r.extras.map((t) => <li key={t}><Leaf />{t}</li>)}</ul>}
            {dishes === 0 && r.dishPhotosNote && <p className="note">{r.dishPhotosNote}</p>}
          </>
        ),
      },
      {
        id: 'horarios', title: 'Horarios y contacto', body: (
          <ul className="rows">
            <li><Clock /><span><strong>Horario</strong>{r.hours || <span className="pending">{PENDING}</span>}</span></li>
            <li><Phone /><span><strong>Teléfono</strong>{r.phone ? <a href={telHref(r.phone)}>{formatPhone(r.phone)}</a> : <span className="pending">{PENDING}</span>}</span></li>
            <li><Tag /><span><strong>Precios</strong>{r.price ? PRICE_LABEL[r.price] : <span className="pending">{PENDING}</span>}</span></li>
          </ul>
        ),
      },
      { id: 'ubicacion', title: 'Ubicación', body: <LocationBlock name={r.name} location={where(r)} coords={r.coords} /> },
    ],
  };
}

export default function RestaurantSheet({ restaurant, onClose }) {
  return <PlaceSheet place={toRestaurantPlace(restaurant)} onClose={onClose} backLabel="Volver a Gastronomía" />;
}
