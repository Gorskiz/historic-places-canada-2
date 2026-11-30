import { useEffect, useState } from 'react'
import ArrowUpRight from './ArrowUpRight'
import { Link } from 'react-router-dom'
import { useMap } from 'react-leaflet'
import { config } from '../config'

export default function MapPlaceCard({ place, language, cache }) {
  const map = useMap()
  const key = `${language}:${place.id}`
  const [photos, setPhotos] = useState(cache.current[key] || null)
  const [failed, setFailed] = useState(false)
  const [index, setIndex] = useState(0)
  const [broken, setBroken] = useState([])
  const fr = language === 'fr'

  useEffect(() => {
    if (cache.current[key]) return
    const controller = new AbortController()
    fetch(`${config.endpoints.place(place.id)}?lang=${language}`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Place unavailable')
        return response.json()
      })
      .then(data => {
        const images = (data.images || []).filter(image => {
          const url = image.r2_url || image.url
          return url && !/arrow|logo|header|icon|noimage/i.test(url)
        })
        cache.current[key] = images
        setPhotos(images)
      })
      .catch(error => { if (error.name !== 'AbortError') setFailed(true) })
    return () => controller.abort()
  }, [key, language, place.id, cache])

  useEffect(() => {
    // Let Leaflet remeasure and pan after asynchronously inserting the gallery.
    map.eachLayer(layer => {
      if (layer.isOpen?.() && layer.update) layer.update()
    })
  }, [photos, failed, map])

  const available = (photos || []).filter(photo => !broken.includes(photo.r2_url || photo.url))
  const currentIndex = available.length ? index % available.length : 0
  const photo = available[currentIndex]
  const location = [place.municipality, place.province].filter(Boolean).join(', ')

  return <article className="map-place-card" aria-label={place.name}>
    {photo ? <figure className="map-photo">
      <div className="map-photo-frame">
        <img key={photo.r2_url || photo.url} src={photo.r2_url || photo.url}
          alt={photo.alt || photo.title || place.name} width="640" height="426" decoding="async"
          onError={() => setBroken(previous => [...previous, photo.r2_url || photo.url])} />
        <span className="map-photo-label">{fr ? 'Dans les archives' : 'From the archive'}</span>
      </div>
      <figcaption className="map-photo-caption">
        <span title={photo.title || ''}>{photo.title || (fr ? 'Photographie du lieu' : 'A closer look')}</span>
        <div className="map-photo-navigation">
          {available.length > 1 && <button type="button" aria-label={fr ? 'Photo précédente' : 'Previous photo'} onClick={() => setIndex((currentIndex + available.length - 1) % available.length)}>←</button>}
          <span aria-live="polite" aria-atomic="true">{currentIndex + 1} / {available.length}</span>
          {available.length > 1 && <button type="button" aria-label={fr ? 'Photo suivante' : 'Next photo'} onClick={() => setIndex((currentIndex + 1) % available.length)}>→</button>}
        </div>
      </figcaption>
    </figure> : <div className="map-photo-empty" role="status">
      <ArrowUpRight />
      {!photos && !failed ? (fr ? 'Ouverture des archives…' : 'Opening the archive…') : failed ? (fr ? 'Photos indisponibles pour le moment.' : 'Photos are temporarily unavailable.') : (fr ? 'Une histoire à découvrir.' : 'A story waiting to be discovered.')}
    </div>}
    <div className="map-card-info">
      <span className="eyebrow">{fr ? 'Lieu patrimonial' : 'Historic place'}</span>
      <h2>{place.name}</h2>
      {location && <p>{location}</p>}
      <Link to={`/place/${place.id}`} className="map-card-link">{fr ? 'Découvrir ce lieu' : 'Discover this place'} <ArrowUpRight /></Link>
    </div>
  </article>
}
