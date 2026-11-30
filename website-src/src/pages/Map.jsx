import { memo, useEffect, useState, useMemo, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, ScaleControl, ZoomControl, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import { config } from '../config'
import SEO from '../components/SEO'
import MapPlaceCard from '../components/MapPlaceCard'
import '../components/mapSetup'
import './Map.css'

const CANADA = [[41, -141], [70, -52]]

function PlaceMarker({ place, language, cache, onSelect }) {
  const [open, setOpen] = useState(false)
  return <Marker position={[place.latitude, place.longitude]} title={place.name} alt={place.name}
    eventHandlers={{
      popupopen: () => { setOpen(true); onSelect(place.id) },
      popupclose: () => { setOpen(false); onSelect(current => current === place.id ? null : current) }
    }}>
    <Popup className="heritage-popup" minWidth={260} maxWidth={340} autoPanPadding={[16, 16]}>
      {open && <MapPlaceCard place={place} language={language} cache={cache} />}
    </Popup>
  </Marker>
}

// Typing and opening one card must not rebuild the entire national marker set.
const MapMarkers = memo(function MapMarkers({ places, language, cache, onSelect }) {
  return <MarkerClusterGroup chunkedLoading removeOutsideVisibleBounds maxClusterRadius={55} showCoverageOnHover={false}>
    {places.map(place => <PlaceMarker key={`${language}:${place.id}`} place={place} language={language} cache={cache} onSelect={onSelect} />)}
  </MarkerClusterGroup>
})

function MapView({ places, query, reset, label }) {
  const map = useMap()
  useEffect(() => {
    const repositionPopup = () => map.eachLayer(layer => {
      if (layer.isOpen?.() && layer.update) layer.update()
    })
    map.on('resize', repositionPopup)
    return () => map.off('resize', repositionPopup)
  }, [map])
  useEffect(() => {
    map.closePopup()
    if (query && places.length) {
      map.fitBounds(places.map(place => [place.latitude, place.longitude]), { padding: [44, 44], maxZoom: 12, animate: false })
    } else if (!query) map.fitBounds(CANADA, { padding: [24, 24], animate: false })
  }, [map, places, query, reset])
  return <div className="map-reset-control leaflet-top leaflet-right">
    <button type="button" onClick={() => { map.closePopup(); map.fitBounds(CANADA, { padding: [24, 24], animate: false }) }}>{label} <ArrowUpRight /></button>
  </div>
}

function Map({ language }) {
  const [places, setPlaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [activeId, setActiveId] = useState(null)
  const photoCache = useRef({})
  const fr = language === 'fr'

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(false)
    setPlaces([])
    setActiveId(null)
    fetch(`${config.endpoints.map}?lang=${language}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Map unavailable')
        return response.json()
      })
      .then(data => { setPlaces(data.places || []); setLoading(false) })
      .catch(error => {
        if (error.name !== 'AbortError') { setError(true); setLoading(false) }
      })
    return () => controller.abort()
  }, [language, retry])

  const filteredPlaces = useMemo(() => {
    const query = debouncedQuery.toLocaleLowerCase(language)
    return places.filter(place => Number.isFinite(place.latitude) && Number.isFinite(place.longitude) &&
      (!query || [place.name, place.municipality, place.province].some(value => value?.toLocaleLowerCase(language).includes(query))))
  }, [places, debouncedQuery, language])

  useEffect(() => { setActiveId(null) }, [filteredPlaces])

  const t = fr ? {
    eyebrow: 'Le Canada, lieu par lieu', title: 'L’histoire se trouve ici.',
    intro: 'Choisissez un repère. Découvrez un lieu et ses photographies.',
    search: 'Rechercher un lieu, une ville, une province', clear: 'Effacer la recherche',
    loading: 'Ouverture de la carte…', count: 'lieux à découvrir', reset: 'Voir le Canada',
    hint: 'Zoomez sur un groupe, puis choisissez un repère.',
    empty: 'Aucun lieu trouvé. Essayez un autre nom ou une autre région.',
    error: 'La carte n’a pas pu être chargée.', retry: 'Réessayer', legend: 'Lieu patrimonial', clusters: 'Groupe de lieux'
  } : {
    eyebrow: 'Canada, place by place', title: 'History lives here.',
    intro: 'Choose a pin. Meet a place through its photographs.',
    search: 'Search a place, city or province', clear: 'Clear search',
    loading: 'Opening the map…', count: 'places to discover', reset: 'View Canada',
    hint: 'Zoom into a cluster, then choose a pin.',
    empty: 'No places found. Try another name or region.',
    error: 'The map couldn’t be loaded.', retry: 'Try again', legend: 'Historic place', clusters: 'Places grouped together'
  }

  return <div className="map-page">
    <SEO lang={language} title={fr ? 'Carte interactive - Lieux patrimoniaux du Canada' : 'Interactive Map - Historic Places Canada'}
      description={fr ? 'Explorez les lieux patrimoniaux du Canada et leurs photographies sur une carte interactive.' : 'Explore Canada’s historic places and their archive photographs on an interactive map.'} />
    <header className="map-intro">
      <div><span className="eyebrow">{t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p></div>
      <div className="map-search-area">
        <label className="sr-only" htmlFor="map-search">{t.search}</label>
        <div className="map-search-field">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg>
          <input id="map-search" type="search" placeholder={t.search} value={searchQuery} onChange={event => setSearchQuery(event.target.value)} />
          {searchQuery && <button type="button" aria-label={t.clear} onClick={() => setSearchQuery('')}>×</button>}
        </div>
        <p className="map-search-status" role="status">{loading ? t.loading : error ? t.error : <><strong>{filteredPlaces.length.toLocaleString(fr ? 'fr-CA' : 'en-CA')}</strong> {filteredPlaces.length === 1 ? (fr ? 'lieu à découvrir' : 'place to discover') : t.count}<span>{t.hint}</span></>}</p>
      </div>
    </header>
    <div className={`map-container-wrapper${activeId !== null ? ' has-selection' : ''}`}>
      {(loading || error || !filteredPlaces.length) && <div className={`map-message ${loading ? 'is-loading' : ''}`} role="status">
        <p>{loading ? t.loading : error ? t.error : t.empty}</p>
        {error && <button type="button" onClick={() => setRetry(value => value + 1)}>{t.retry} <ArrowUpRight /></button>}
      </div>}
      <MapContainer center={[55, -96]} zoom={4} zoomControl={false} minZoom={3}
        maxBounds={[[30, -170], [85, -40]]} className="heritage-map" aria-label={fr ? 'Carte des lieux patrimoniaux' : 'Map of historic places'}>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapView places={filteredPlaces} query={debouncedQuery} reset={retry} label={t.reset} />
        <ZoomControl position="bottomright" />
        <ScaleControl position="bottomleft" imperial={false} />
        <MapMarkers places={filteredPlaces} language={language} cache={photoCache} onSelect={setActiveId} />
      </MapContainer>
      <div className="map-key" aria-label={fr ? 'Légende' : 'Map legend'}><span><img src="/map-pin.svg" width="14" height="20" alt="" />{t.legend}</span><span><i aria-hidden="true">3</i>{t.clusters}</span></div>
    </div>
  </div>
}

export default Map
import ArrowUpRight from '../components/ArrowUpRight'
