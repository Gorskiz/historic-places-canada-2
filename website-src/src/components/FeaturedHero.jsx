import { useState } from 'react'
import ArrowUpRight from './ArrowUpRight'
import { Link, useNavigate } from 'react-router-dom'
import places from '../data/featured-places.json'
import './FeaturedHero.css'

export default function FeaturedHero({ language, stats }) {
  const fr = language === 'fr'
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const [hasBrowsed, setHasBrowsed] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const place = places[selected]
  const details = place[language]
  const select = index => { setSelected((index + places.length) % places.length); setFailed(false); setHasBrowsed(true) }
  const submit = event => { event.preventDefault(); navigate(`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`) }
  return <section className="archive-hero" aria-labelledby="hero-title">
    <div className="container">
      <div className="hero-overline"><span className="eyebrow">{fr ? 'Le Canada, lieu par lieu' : 'Canada, one place at a time'}</span><span className="eyebrow">{fr ? 'Un patrimoine à découvrir' : 'A living collection of our past'}</span></div>
      <div className="archive-hero-grid">
        <div className="hero-intro">
          <h1 id="hero-title">{fr ? <>L’histoire<br />habite <em>ici.</em></> : <>History<br />lives <em>here.</em></>}</h1>
          <p className="hero-description">{fr ? 'Derrière chaque lieu, une histoire. Explorez les bâtiments, les paysages et les communautés qui ont façonné le Canada.' : 'Every place holds a story. Discover the buildings, landscapes, and communities that have shaped Canada.'}</p>
          <form className="hero-search" onSubmit={submit} role="search">
            <label className="eyebrow" htmlFor="home-search">{fr ? 'Où votre curiosité vous mènera-t-elle ?' : 'Where will your curiosity take you?'}</label>
            <div><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg><input id="home-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={fr ? 'Un lieu, une ville, une histoire…' : 'A place, a town, a story…'} /><button type="submit" aria-label={fr ? 'Rechercher des lieux' : 'Search historic places'}><ArrowUpRight /></button></div>
          </form>
          <Link className="hero-map-link" to="/map">{fr ? 'Ou laissez la carte vous guider' : 'Or let the map lead the way'} <ArrowUpRight /></Link>
        </div>
        <div className="archive-gallery" role="region" aria-label={fr ? 'Photographies en vedette' : 'Featured archive photographs'}>
          <div className="plate-top"><span className="eyebrow">{fr ? 'Extrait du registre' : 'From the register'}</span><span className="eyebrow">№ {String(selected + 1).padStart(2, '0')} / 04</span></div>
          <figure className="archive-plate" id="archive-plate" aria-live="polite" aria-atomic="true">
            <div className="plate-photo" data-changing={hasBrowsed || undefined} key={place.id}>
              {failed ? <p role="status">{fr ? 'Photographie indisponible' : 'Photograph unavailable'}</p> : <img src={place.image} alt={details.caption} lang={details.captionLanguage} width={place.width} height={place.height} fetchpriority="high" onError={() => setFailed(true)} />}
              <span className="plate-stamp" aria-hidden="true">CANADA<br /><span>ARCHIVE</span></span>
            </div>
            <figcaption><span className="plate-location">{details.municipality} / {details.province}</span><Link className="plate-name" to={`/place/${place.id}`}>{details.name}<ArrowUpRight /></Link><p className="plate-credit" lang={details.captionLanguage}>{details.caption}</p></figcaption>
          </figure>
          <div className="plate-controls"><div className="plate-tabs">{places.map((item, index) => <button key={item.id} type="button" onClick={() => select(index)} aria-pressed={index === selected} aria-label={`${String(index + 1).padStart(2, '0')} — ${item[language].name}`} aria-controls="archive-plate">{String(index + 1).padStart(2, '0')}</button>)}</div><div className="plate-arrows"><button type="button" onClick={() => select(selected - 1)} aria-label={fr ? 'Lieu précédent' : 'Previous place'} aria-controls="archive-plate">←</button><button type="button" onClick={() => select(selected + 1)} aria-label={fr ? 'Lieu suivant' : 'Next place'} aria-controls="archive-plate">→</button></div></div>
        </div>
      </div>
      <div className="hero-bottom"><p><span className="status-dot" aria-hidden="true" />{fr ? 'Notre histoire, préservée ensemble.' : 'Our history. Preserved, together.'}</p><div><span><strong>{stats?.totalPlaces ? stats.totalPlaces.toLocaleString(fr ? 'fr-CA' : 'en-CA') : '11,000+'}</strong> {fr ? 'lieux patrimoniaux' : 'historic places'}</span><span><strong>13</strong> {fr ? 'provinces et territoires' : 'provinces & territories'}</span><span><strong>EN / FR</strong> {fr ? 'deux langues, une histoire' : 'two languages, shared stories'}</span></div></div>
    </div>
  </section>
}
