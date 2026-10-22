import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { config } from '../config'
import SEO from '../components/SEO'
import FeaturedHero from '../components/FeaturedHero'
import places from '../data/featured-places.json'
import './Home.css'

const regions = [
  ['British Columbia', 'Colombie-Britannique', 'BC'], ['Alberta', 'Alberta', 'AB'], ['Saskatchewan', 'Saskatchewan', 'SK'], ['Manitoba', 'Manitoba', 'MB'], ['Ontario', 'Ontario', 'ON'], ['Quebec', 'Québec', 'QC'], ['New Brunswick', 'Nouveau-Brunswick', 'NB'], ['Nova Scotia', 'Nouvelle-Écosse', 'NS'], ['Prince Edward Island', 'Île-du-Prince-Édouard', 'PE'], ['Newfoundland and Labrador', 'Terre-Neuve et Labrador', 'NL'], ['Yukon', 'Yukon', 'YT'], ['Northwest Territories', 'Territoires du Nord-Ouest', 'NT'], ['Nunavut', 'Nunavut', 'NU'],
]

export default function Home({ language }) {
  const [stats, setStats] = useState(null)
  const [filters, setFilters] = useState(null)
  const fr = language === 'fr'
  useEffect(() => {
    const controller = new AbortController()
    const load = async (endpoint, update) => {
      try { const response = await fetch(`${endpoint}?lang=${language}`, { signal: controller.signal }); if (response.ok) update(await response.json()) } catch (error) { if (error.name !== 'AbortError') console.error('Archive data unavailable:', error) }
    }
    load(config.endpoints.stats, setStats)
    load(config.endpoints.filters, setFilters)
    return () => controller.abort()
  }, [language])
  const provinceLink = (en, translated) => {
    const candidates = (filters?.provinces || []).map(item => typeof item === 'string' ? item : item.province)
    const name = candidates.includes(translated) ? translated : candidates.includes(en) ? en : fr ? translated : en
    return `/search?province=${encodeURIComponent(name)}`
  }
  return <div className="home">
    <SEO lang={language} title={fr ? 'L’histoire habite ici' : 'History lives here'} description={fr ? 'Explorez les lieux qui ont façonné le Canada. Un registre communautaire de bâtiments, de paysages et de patrimoine.' : 'Explore the places that shaped Canada. A community-preserved register of historic buildings, landscapes, and shared stories.'} />
    <script type="application/ld+json">{JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Historic Places Canada 2', url: window.location.origin, inLanguage: ['en-CA', 'fr-CA'], potentialAction: { '@type': 'SearchAction', target: `${window.location.origin}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } })}</script>
    <FeaturedHero language={language} stats={stats} />
    <section className="region-section" aria-labelledby="region-title"><div className="container">
      <div className="section-heading"><div><span className="eyebrow">01 / {fr ? 'D’un océan à l’autre' : 'From coast to coast to coast'}</span><h2 id="region-title">{fr ? <>Tout un pays.<br /><em>Tant d’histoires.</em></> : <>One country.<br /><em>Countless stories.</em></>}</h2></div><p>{fr ? 'Des rues de votre quartier aux horizons lointains. Choisissez une province ou un territoire pour commencer.' : 'From the streets you know to the places you’ve yet to find. Choose a province or territory and start exploring.'}</p></div>
      <div className="region-index">{regions.map(([en, translated, code], index) => <Link key={code} to={provinceLink(en, translated)}><span className="region-number">{String(index + 1).padStart(2, '0')}</span><span>{fr ? translated : en}</span><span className="region-code">{code}</span><span className="region-arrow" aria-hidden="true">↗</span></Link>)}<Link className="all-regions" to="/search"><span>{fr ? 'Explorer tout le registre' : 'Explore the full register'}</span><span aria-hidden="true">↗</span></Link></div>
    </div></section>
    <section className="collection-section" aria-labelledby="collection-title"><div className="container">
      <div className="section-heading"><div><span className="eyebrow">02 / {fr ? 'Regards sur le patrimoine' : 'A closer look'}</span><h2 id="collection-title">{fr ? 'Des lieux. Des vies.' : 'Places with a past.'}</h2></div><Link className="text-link" to="/search">{fr ? 'Parcourir la collection' : 'Browse the collection'} <span aria-hidden="true">↗</span></Link></div>
      <div className="collection-grid">{places.slice(1).map((place, index) => <article className="collection-card" key={place.id}><Link to={`/place/${place.id}`} className="collection-photo"><img src={place.image} width={place.width} height={place.height} alt={place[language].caption} lang={place[language].captionLanguage} loading="lazy" /><span aria-hidden="true">↗</span></Link><div className="collection-meta"><span className="eyebrow">{place[language].province}</span><span>0{index + 1}</span></div><h3><Link to={`/place/${place.id}`}>{place[language].name}</Link></h3><p>{place[language].municipality}</p><p className="collection-credit" lang={place[language].captionLanguage}>{place[language].caption}</p></article>)}</div>
    </div></section>
    <section className="map-invitation"><div className="container map-invitation-grid"><div className="map-art" aria-hidden="true"><div className="map-grid" /><span className="map-cross cross-one">+</span><span className="map-cross cross-two">+</span><span className="map-cross cross-three">+</span><svg viewBox="0 0 400 240" fill="none"><path d="M40 180C90 200 65 80 130 110S190 185 225 115S290 55 355 75" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5"/><circle cx="40" cy="180" r="6" fill="currentColor"/><circle cx="225" cy="115" r="6" fill="currentColor"/><circle cx="355" cy="75" r="6" fill="currentColor"/></svg><span className="map-art-label">{fr ? 'SUIVEZ VOTRE CURIOSITÉ' : 'FOLLOW YOUR CURIOSITY'}</span></div><div><span className="eyebrow">03 / {fr ? 'Sur le terrain' : 'Out in the open'}</span><h2>{fr ? <>L’histoire est<br /><em>tout près.</em></> : <>History is<br /><em>closer than you think.</em></>}</h2><p>{fr ? 'Une gare oubliée. Une rue familière. Un paysage qui raconte. Découvrez le patrimoine autour de vous sur la carte.' : 'An old railway station. A familiar street. A landscape with a story to tell. Find a little history around you on the map.'}</p><Link className="button" to="/map">{fr ? 'Ouvrir la carte' : 'Explore the map'} <span aria-hidden="true">↗</span></Link></div></div></section>
    <section className="preservation-section"><div className="container preservation-grid"><div><span className="eyebrow">04 / {fr ? 'Notre raison d’être' : 'Why we’re here'}</span><div className="preservation-mark" aria-hidden="true"><img src="/maple-leaf.svg" alt="" width="140" height="150" /><span>POUR L’AVENIR / FOR THE FUTURE</span></div></div><div><h2>{fr ? <>Le passé mérite<br /><em>un avenir.</em></> : <>The past deserves<br /><em>a future.</em></>}</h2><p>{fr ? 'Les lieux disparaissent. Leurs histoires ne devraient pas. Ce projet communautaire préserve les dossiers du Registre canadien des lieux patrimoniaux pour qu’ils restent accessibles aux générations à venir.' : 'Places can disappear. Their stories shouldn’t. This independent community project preserves records from the Canadian Register of Historic Places, keeping our shared heritage accessible for the generations ahead.'}</p><Link className="text-link" to="/about">{fr ? 'L’histoire de ce projet' : 'The story behind the project'} <span aria-hidden="true">↗</span></Link><div className="preservation-values"><span>{fr ? 'Un projet communautaire' : 'Community led'}</span><span>{fr ? 'Code ouvert' : 'Open source'}</span><span>{fr ? 'Recherche et éducation' : 'For research & education'}</span></div></div></div></section>
    <section className="home-record-notice"><div className="container"><details><summary>{fr ? 'Une note sur les archives' : 'A note on the archive'} <span>{fr ? 'Avant votre visite' : 'Before you visit'} <span aria-hidden="true">+</span></span></summary><div><p>{fr ? 'Ces dossiers préservés peuvent être incomplets, anciens ou inexacts. Certains lieux peuvent avoir changé de statut ou ne plus exister. Consultez l’organisme patrimonial responsable pour obtenir des renseignements à jour, et vérifiez les conditions d’accès avant une visite.' : 'These preserved records may be incomplete, outdated, or inaccurate. Some places may have changed status or no longer exist. Consult the responsible heritage authority for current information, and confirm access before planning a visit.'}</p><p>{fr ? 'Source : Registre canadien des lieux patrimoniaux.' : 'Source: Canadian Register of Historic Places.'}</p></div></details></div></section>
  </div>
}
