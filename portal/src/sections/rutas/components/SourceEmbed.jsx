import { useEffect, useState } from 'react';
import styled from '@emotion/styled';

const Frame = styled.div`
  position: relative; border-radius: 12px; overflow: hidden; background: rgb(255 255 255 / .04); border: 1px solid rgb(201 162 39 / .3);
  /* Alto fijo generoso: el mapa queda a la vista en móvil aunque la actividad traiga fotos (se desplaza dentro). */
  iframe.strava { display: block; width: 100%; height: clamp(440px, 118vw, 520px); border: 0; @media (min-width: 700px) { height: 480px; } }
  iframe.wikiloc { display: block; width: 100%; height: clamp(360px, 90vw, 460px); border: 0; }
  .msg { padding: 1rem; font-size: .84rem; line-height: 1.45; color: ${({ theme }) => theme.color.mist}; }
  .msg strong { color: ${({ theme }) => theme.color.warm}; }
`;

/*
 * Strava: enlace de inserción oficial (https://strava-embeds.com/activity/<id>, el formato actual de
 * «Compartir → Insertar»; el antiguo /activities/<id>/embed ya no funciona). Se usa como iframe directo:
 * no se ejecuta ningún script de Strava dentro del portal. La actividad y el perfil deben ser públicos («Todos»).
 * Un iframe de otro dominio no avisa si falla, así que si no termina de cargar en 12 s se muestra un aviso
 * (las métricas de la ficha siguen visibles en cualquier caso).
 */
function StravaEmbed({ track }) {
  const [state, setState] = useState('loading');
  useEffect(() => {
    setState('loading');
    const timer = setTimeout(() => setState((v) => (v === 'ok' ? v : 'slow')), 12000);
    return () => clearTimeout(timer);
  }, [track.id]);
  const src = track.embed.url || `https://strava-embeds.com/activity/${encodeURIComponent(track.embed.id)}`;
  return (
    <>
      <iframe key={track.id} className="strava" src={src} title={`Mapa de Strava: ${track.name}`} loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setState('ok')} />
      {state === 'slow' && <p className="msg" role="status"><strong>El mapa de Strava no cargó.</strong> Las métricas de esta ficha son las del registro; el recorrido completo está en la fuente.</p>}
    </>
  );
}

function WikilocEmbed({ track }) {
  if (!track.embed.id) {
    return <p className="msg"><strong>Mapa pendiente.</strong> Falta el enlace exacto de la ficha de Wikiloc para mostrar su mapa oficial.</p>;
  }
  const src = `https://es.wikiloc.com/wikiloc/embedv2.do?id=${encodeURIComponent(track.embed.id)}&measures=on&title=off&near=off&images=off&maptype=H`;
  return <iframe className="wikiloc" src={src} title={`Mapa de Wikiloc: ${track.name}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />;
}

/** Mapa incrustado oficial de la fuente (cuando aún no hay GPX propio o con permiso). */
export default function SourceEmbed({ track }) {
  return (
    <Frame>
      {track.embed.kind === 'strava' ? <StravaEmbed track={track} /> : <WikilocEmbed track={track} />}
    </Frame>
  );
}
