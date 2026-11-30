import { BrowserRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import ArrowUpRight from './components/ArrowUpRight'
import { useState, useEffect, lazy, Suspense } from 'react'
import ScrollToTop from './components/ScrollToTop'
import SEO from './components/SEO'
import Home from './pages/Home'
import './App.css'
import './editorial.css'

const REPO = 'https://github.com/Gorskiz/historic-places-canada-2'
const Search = lazy(() => import('./pages/Search'))
const Map = lazy(() => import('./pages/Map'))
const PlaceDetail = lazy(() => import('./pages/PlaceDetail'))
const About = lazy(() => import('./pages/About'))
const ApiDocs = lazy(() => import('./pages/ApiDocs'))

function Site({ language, setLanguage }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const fr = language === 'fr'
  useEffect(() => setMenuOpen(false), [location.pathname, language])
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [])
  const links = [['/search', fr ? 'Les lieux' : 'Explore places'], ['/map', fr ? 'La carte' : 'The map'], ['/about', fr ? 'Le projet' : 'Our story'], ['/docs', 'API']]
  return <div className="app">
    <a className="skip-link" href="#main-content">{fr ? 'Aller au contenu' : 'Skip to content'}</a>
    <div className="site-note"><div className="container"><span>{fr ? 'Le patrimoine nous appartient. Son avenir aussi.' : 'Our heritage belongs to everyone. So does its future.'}</span><span>{fr ? 'Un projet communautaire indépendant' : 'An independent community project'} <ArrowUpRight /></span></div></div>
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo" aria-label={fr ? 'Lieux patrimoniaux Canada — accueil' : 'Historic Places Canada — home'}>
          <img src="/maple-leaf.svg" alt="" width="38" height="42" className="logo-icon" />
          <span className="wordmark">{fr ? 'Lieux patrimoniaux' : 'Historic Places'}<span>Canada<sup>2</sup><small>{fr ? 'LE REGISTRE COMMUNAUTAIRE' : 'THE COMMUNITY REGISTER'}</small></span></span>
        </Link>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? (fr ? 'Fermer' : 'Close') : 'Menu'} <span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>
        <nav id="site-navigation" className={`nav ${menuOpen ? 'is-open' : ''}`} aria-label={fr ? 'Navigation principale' : 'Main navigation'}>
          {links.map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}
          <button onClick={() => setLanguage(fr ? 'en' : 'fr')} className="lang-toggle" aria-label={fr ? 'Switch to English' : 'Passer en français'} lang={fr ? 'en' : 'fr'}>{fr ? 'EN' : 'FR'} <ArrowUpRight /></button>
        </nav>
      </div>
    </header>
    <main className="main" id="main-content" tabIndex="-1">
      <Suspense fallback={<p className="container route-loading" role="status">{fr ? 'Ouverture du registre…' : 'Opening the register…'}</p>}><Routes>
        <Route path="/" element={<Home language={language} />} />
        <Route path="/search" element={<Search language={language} />} />
        <Route path="/map" element={<Map language={language} />} />
        <Route path="/place/:id" element={<PlaceDetail language={language} />} />
        <Route path="/about" element={<About language={language} />} />
        <Route path="/docs" element={<ApiDocs language={language} />} />
        <Route path="*" element={<div className="container not-found"><SEO title={fr ? 'Lieu introuvable' : 'Page not found'} lang={language} /><span className="eyebrow">404 / {fr ? 'Hors des sentiers' : 'Off the beaten path'}</span><h1>{fr ? 'Une autre histoire vous attend.' : 'There’s more history to find.'}</h1><p>{fr ? 'Cette page est introuvable. Retrouvez votre chemin dans le registre.' : 'We couldn’t find this page. Find your way back into the collection.'}</p><Link className="button" to="/search">{fr ? 'Explorer les lieux' : 'Explore the places'} <ArrowUpRight /></Link></div>} />
      </Routes></Suspense>
    </main>
    <footer className="footer"><div className="container">
      <div className="footer-top"><Link to="/" className="footer-title">{fr ? 'Une histoire à' : 'A past worth'}<br /><em>{fr ? 'transmettre.' : 'passing on.'}</em></Link><div><span className="eyebrow">{fr ? 'Gardons notre histoire accessible.' : 'Keeping our history within reach.'}</span><p>{fr ? 'Un registre préservé par la communauté, pour les générations à venir.' : 'A community-preserved record of the places that shaped us. For the generations ahead.'}</p></div></div>
      <div className="footer-bottom"><p>© {new Date().getFullYear()} Historic Places Canada 2<br /><span>{fr ? 'Source : Registre canadien des lieux patrimoniaux' : 'Source: Canadian Register of Historic Places'}</span></p><div className="footer-links"><Link to="/about">{fr ? 'Le projet' : 'About the project'}</Link><Link to="/docs">{fr ? 'Documentation API' : 'API documentation'}</Link><a href={`${REPO}/releases/tag/v1.0`} target="_blank" rel="noreferrer"><span>{fr ? 'Télécharger les données' : 'Download the data'} <ArrowUpRight /></span></a><a href={REPO} target="_blank" rel="noreferrer"><span>GitHub <ArrowUpRight /></span></a></div></div>
    </div></footer>
  </div>
}

export default function App() {
  const [language, setLanguage] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('lang')
    if (requested === 'fr' || requested === 'en') return requested
    try { return localStorage.getItem('historic_language') === 'fr' ? 'fr' : 'en' } catch { return 'en' }
  })
  useEffect(() => {
    document.documentElement.lang = `${language}-CA`
    try { localStorage.setItem('historic_language', language) } catch { /* Browsing remains available without storage. */ }
  }, [language])
  return <BrowserRouter><ScrollToTop /><Site language={language} setLanguage={setLanguage} /></BrowserRouter>
}
