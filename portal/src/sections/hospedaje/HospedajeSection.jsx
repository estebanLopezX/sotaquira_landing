import { useCallback, useRef, useState } from 'react';
import { LODGINGS, FEATURED_LODGINGS, STAY_STEP_SVH, formatCop, priceLabel } from './data';
import { AMENITIES } from './components/amenities';
import { useStepScroll } from '@/components/ring/useStepScroll';
import { useRibbon } from '@/components/ring/useRibbon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import NavSpace from '@/components/ui/NavSpace';
import StayDetail from './components/StayDetail';
import RingCarousel from '@/components/ring/RingCarousel';
import ScrollRail from '@/components/ring/ScrollRail';
import SceneLayers from '@/components/ring/SceneLayers';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { Building, Pin } from '@/components/ui/Icons';
import { focusWhenShown, Section, Stage, AllRow, DirectoryArea, Intro, Title, Line, More, Sub, Note, useRingIntro } from '@/components/ring/RingLayout';

const RING_LABELS = { list: 'Alojamientos disponibles', prev: 'Alojamiento anterior', next: 'Alojamiento siguiente', pager: 'Paginación de alojamientos' };

/** Datos del listado: nombre, tipo y hasta dos servicios distintivos (solo los que existen). */
const PLACES = LODGINGS.map((l) => ({
  id: l.id, name: l.name, photo: l.image, position: l.position, kicker: l.type, raw: l,
  facts: [
    l.type && { icon: <Building size={14} />, text: l.type },
    ...(l.amenities || []).slice(0, 2).filter((k) => AMENITIES[k]).map((k) => ({ icon: AMENITIES[k].icon, text: AMENITIES[k].label })),
  ].filter(Boolean),
}));

function LodgingDetail({ raw: l }) {
  return (
    <>
      {l.location && <p style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.92rem' }}><Pin size={16} />{l.location}</p>}
      {l.summary && <p className="desc">{l.summary}</p>}
      {l.amenities?.length > 0 && (
        <ul className="chips" aria-label="Servicios">
          {l.amenities.filter((k) => AMENITIES[k]).map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
        </ul>
      )}
      <p className="note">Fuente: guía SITUR Sotaquirá · Tarifa por confirmar con el alojamiento.</p>
    </>
  );
}

export default function StayHero() {
  const sectionRef = useRef(null);
  const itemsRef = useRef([]);
  const listRef = useRef(null);
  const lock = useRef(false);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [list, setList] = useState(false);
  const [preview, setPreview] = useState(null);
  const [initial, setInitial] = useState(null);
  const saved = useRef(0);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const opener = useRef(null);
  const n = FEATURED_LODGINGS.length;
  const bgIndex = Math.max(0, LODGINGS.findIndex((l) => l.id === ((list && preview) || FEATURED_LODGINGS[active].id)));

  const { moveTo } = useRibbon({ count: n, itemsRef, containerRef: listRef, onChange: setActive, reduced });
  const { scrollToIndex } = useStepScroll({ sectionRef, count: n, onIndex: (i) => { if (!lock.current) moveTo(i); } });

  // Scroll y tarjeta siempre van juntos: elegir una tarjeta lleva el scroll a su tramo.
  const select = useCallback((i) => {
    lock.current = true;
    moveTo(i);
    const unlock = () => { lock.current = false; };
    scrollToIndex(i, unlock);
    setTimeout(unlock, 2400); // seguro si el usuario interrumpe el desplazamiento
  }, [moveTo, scrollToIndex]);

  // Principal: ficha del alojamiento que se muestra. Secundaria: listado completo. Ambas dentro de la sección.
  const openPanel = (id, from) => { saved.current = active; opener.current = from; setInitial(id); setList(true); };
  // «Volver al recorrido»: conserva la tarjeta que se estaba viendo y devuelve el foco al botón que abrió el panel.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) select(saved.current);
    focusWhenShown(() => opener.current?.current);
  }, [active, select]);

  useRingIntro(sectionRef);

  return (
    <Section ref={sectionRef} style={{ '--span': `${n * STAY_STEP_SVH}svh` }} aria-label="Dónde dormir en Sotaquirá">
      <Stage data-list={list}>
        <SceneLayers items={LODGINGS} active={bgIndex} reduced={reduced} />
        <NavSpace />
        <Intro>
          <Title>
            <Line><span data-mask style={{ display: 'block' }}>Quédate</span></Line>
            <Line><span data-mask style={{ display: 'block' }}>un poco <More>más</More></span></Line>
          </Title>
          <Sub data-fade>Descansa rodeado de la tranquilidad de nuestras montañas.</Sub>
          <Note data-fade>Alojamientos y fotos de la guía SITUR Sotaquirá · tarifas por confirmar</Note>
        </Intro>
        {list ? (
          <DirectoryArea>
            <PlaceDirectory
              id="dormir-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} alojamientos`} title="Todos los alojamientos"
              items={PLACES} renderDetail={LodgingDetail} onClose={closeList} onPreview={setPreview} initialId={initial}
            />
          </DirectoryArea>
        ) : (
          <StayDetail key={FEATURED_LODGINGS[active].id} lodging={FEATURED_LODGINGS[active]}
            openRef={openBtn} onOpen={() => openPanel(FEATURED_LODGINGS[active].id, openBtn)} />
        )}
        {/* El anillo sigue montado (oculto) mientras se ve el listado: conserva su giro y sus medidas. */}
        <div style={{ display: list ? 'none' : 'contents' }}>
          <AllRow>
            <SeeAllButton ref={allBtn} type="button" onClick={() => openPanel(null, allBtn)}><SeeAllIcon size={18} />Ver todos los alojamientos</SeeAllButton>
          </AllRow>
          <RingCarousel items={FEATURED_LODGINGS} active={active} onSelect={select} itemsRef={itemsRef} containerRef={listRef}
            describe={(l) => `${l.name}, ${l.type}, ${priceLabel(l)}`} labels={RING_LABELS}
            caption={(l) => (l.price ? <em>${formatCop(l.price)} <small>COP</small> / noche</em> : <em><small>{l.type}</small></em>)} />
        </div>
        <ScrollRail sectionRef={sectionRef} />
      </Stage>
    </Section>
  );
}
