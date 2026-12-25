import { useEffect, useMemo, useRef, useState } from 'react';
import Map from './Map.tsx';
import { filterPlaceEvents, filterPlaces, initialView, people, periods, places, routes, sources } from './places.ts';

export default function App() {
  const searchInput = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [period, setPeriod] = useState('');
  const [person, setPerson] = useState('');
  const [route, setRoute] = useState('');
  const [selected, setSelected] = useState('jerusalem');
  const [view, setView] = useState(initialView);
  const found = useMemo(() => filterPlaces(text, period, person), [text, period, person]);
  const activeRoute = routes.find(item => item.id === route);
  const routePlaces = useMemo(() => activeRoute?.stops.map(id => places.find(place => place.id === id)!) ?? [], [activeRoute]);
  const visible = activeRoute ? found.filter(place => routePlaces.some(stop => stop.id === place.id)) : found;
  const current = visible.find(place => place.id === selected) ?? visible[0];
  // When filtering narrows the list to a single place, keep its map marker
  // and detail card together even if the previous zoom was far away.
  const solePlace = visible.length === 1 ? visible[0] : undefined;
  useEffect(() => {
    if (!solePlace) return;
    setSelected(solePlace.id);
    setView(previous => ({ lon: solePlace.at[0], lat: solePlace.at[1], zoom: previous.zoom }));
  }, [solePlace]);

  function clearFilters() {
    setText('');
    setPeriod('');
    setPerson('');
    setRoute('');
    searchInput.current?.focus();
  }

  function focus(id: string) {
    const place = places.find(place => place.id === id)!;
    setSelected(id);
    setView({ lon: place.at[0], lat: place.at[1], zoom: Math.max(2.5, view.zoom) });
  }

  return <div className="stack">
    <section className="panel form">
      <div className="two collapse">
        <label>Buscar lugar, região ou evento<input ref={searchInput} type="search" value={text} onChange={event => setText(event.target.value)} placeholder="Ex.: naufrágio" /></label>
        <label>Período<select value={period} onChange={event => setPeriod(event.target.value)}><option value="">Todos os períodos</option>
          {periods.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Personagem<select value={person} onChange={event => setPerson(event.target.value)}><option value="">Todos os personagens</option>
          {people.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Rota histórica<select value={route} onChange={event => { setRoute(event.target.value); setView(initialView); }}><option value="">Sem itinerário</option>
          {routes.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      </div>
      <div className="row">
        <button type="button" disabled={!(text || period || person || route)} onClick={clearFilters}>
          Limpar filtros
        </button>
      </div>
    </section>
    <div className="split">
      <section className="panel stack" id="mapa" tabIndex={-1}>
        <div className="row between"><h2>Mapa de lugares bíblicos</h2><small role="status">{visible.length} de {places.length} lugares</small></div>
        <Map visible={visible} route={routePlaces} selected={current?.id ?? ''} choose={setSelected} view={view} setView={setView} />
        {activeRoute && <div className="subtle stack"><strong>{activeRoute.title} · {activeRoute.reference}</strong>
          <ol className="row route-stops" aria-label="Paradas do itinerário">{routePlaces.map(place => <li key={place.id}>
            <button type="button" disabled={!visible.some(item => item.id === place.id)}
              aria-pressed={current?.id === place.id} onClick={() => focus(place.id)}>{place.name}</button>
          </li>)}</ol>
          {visible.length < routePlaces.length && <small>As paradas que não correspondem aos filtros ficam indisponíveis.</small>}
        </div>}
        <div className="row">
          <small>Cartografia <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a> · Pontos <a href="https://www.openbible.info/geo/data/merged.txt">OpenBible.info (2007)</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · coordenadas adaptadas · <a href="./licenses/geodata.txt">Avisos</a></small>
        </div>
      </section>
      <aside className="stack">
        <section className="panel stack" id="locais" tabIndex={-1}>
          <h2>Locais encontrados</h2>
          {!visible.length && <p className="muted">Nenhum local corresponde a esses filtros.</p>}
          <ul className="list atlas-locations">{visible.map(place => <li key={place.id}>
            <button className="selection" aria-pressed={current?.id === place.id} onClick={() => focus(place.id)}>{place.name} · {place.region}</button>
          </li>)}</ul>
        </section>
        {current && <section className="panel stack" aria-label="Ficha do local">
          <div><h2>{current.name}</h2><div className="tags"><span className="tag">{current.status}</span><span className="tag">{current.region}</span></div></div>
          <small>{current.at[1].toFixed(3)}° N · {current.at[0].toFixed(3)}° E</small>
          <ul className="list">{filterPlaceEvents(current, text, period, person).map(item => <li className="subtle" key={item.reference}>
            <strong>{item.reference}</strong><p>{item.description}</p><small>{item.period} · {item.characters.join(', ')}</small>
          </li>)}</ul>
          <a href={current.source}>{current.source === sources.geocoding ? 'Consultar conjunto de coordenadas' : 'Consultar identificação geográfica'}</a>
        </section>}
      </aside>
    </div>
  </div>;
}
