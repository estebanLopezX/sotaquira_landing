import PlaceSheet from '@/components/place/PlaceSheet';
import LocationBlock from '@/components/place/LocationBlock';
import { formatPhone, mapsSearchHref, telHref } from '@/components/place/placeLinks';
import { CalendarCheck, Phone, Route, Tag, User } from '@/components/ui/Icons';
import { AMENITIES } from './components/amenities';
import { formatCop } from './data';
import { FOTOS_PRUEBA } from '@/lib/fotosPrueba';

const PENDING = 'Por confirmar';

/**
 * Ficha de un alojamiento: Descripción · Servicios y contacto · Ubicación.
 * Acción principal según lo que esté verificado: «Reservar» (canal de reserva), «Consultar disponibilidad»
 * (teléfono de la guía) o, si no hay ninguno, «Ver en Google Maps».
 */
export function toLodgingPlace(l) {
  const maps = { label: 'Ver en Google Maps', href: mapsSearchHref(l.name), icon: <Route /> };
  const primary = l.booking ? { label: 'Reservar', href: l.booking, icon: <CalendarCheck /> }
    : l.phone ? { label: 'Consultar disponibilidad', href: telHref(l.phone), icon: <Phone /> }
      : maps;
  const amenities = (l.amenities || []).filter((k) => AMENITIES[k]);

  return {
    id: l.id, section: 'Dónde dormir', type: l.type, name: l.name, location: l.location, lead: l.summary,
    gallery: l.gallery?.length ? l.gallery : [{ src: l.image, thumb: l.image, alt: l.name }],
    facts: [
      { icon: <Tag />, label: 'Tarifa', value: l.price ? `Desde $${formatCop(l.price)} COP por noche` : 'Por confirmar con el alojamiento', pending: !l.price },
      { icon: <Phone />, label: 'Contacto', value: l.phone ? `${formatPhone(l.phone)}${l.contactName ? ` · ${l.contactName}` : ''}` : PENDING, pending: !l.phone },
      { icon: <CalendarCheck />, label: 'Reservas', value: l.booking ? 'En línea' : l.phone ? 'Por teléfono (consultar disponibilidad)' : PENDING, pending: !l.booking && !l.phone },
    ],
    primary,
    secondary: primary === maps ? null : maps,
    actionNote: l.booking ? null : l.phone
      ? 'Teléfono tomado de la guía SITUR. Aún no hay un canal de reserva en línea verificado.'
      : 'La guía SITUR no trae teléfono ni canal de reserva de este alojamiento: por confirmar.',
    source: FOTOS_PRUEBA
      ? 'Información: guía SITUR Sotaquirá turística y cultural. Fotos de prueba (Unsplash): no corresponden a este lugar.'
      : 'Información y fotos: guía SITUR Sotaquirá turística y cultural.',
    blocks: [
      { id: 'descripcion', title: 'Descripción', body: <p>{l.description || l.summary}</p> },
      {
        id: 'servicios', title: 'Servicios y contacto', body: (
          <>
            {amenities.length > 0 && <ul className="chips" aria-label="Servicios">{amenities.map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}</ul>}
            <ul className="rows">
              <li><Phone /><span><strong>Teléfono</strong>{l.phone ? <a href={telHref(l.phone)}>{formatPhone(l.phone)}</a> : <span className="pending">{PENDING}</span>}</span></li>
              {l.contactName && <li><User /><span><strong>Atiende</strong>{l.contactName}</span></li>}
              <li><CalendarCheck /><span><strong>Reservas</strong>{l.booking ? <a href={l.booking} target="_blank" rel="noopener noreferrer">Reservar en línea</a> : <span className="pending">Canal de reserva por confirmar</span>}</span></li>
              <li><Tag /><span><strong>Tarifa</strong>{l.price ? `Desde $${formatCop(l.price)} COP por noche` : <span className="pending">Por confirmar con el alojamiento</span>}</span></li>
            </ul>
            <p className="note">Los servicios salen de la descripción de la guía SITUR o de lo que se ve en sus fotos.</p>
          </>
        ),
      },
      { id: 'ubicacion', title: 'Ubicación', body: <LocationBlock name={l.name} location={l.location} coords={l.coords} /> },
    ],
  };
}

export default function LodgingSheet({ lodging, onClose }) {
  return <PlaceSheet place={toLodgingPlace(lodging)} onClose={onClose} backLabel="Volver a Dónde dormir" />;
}
