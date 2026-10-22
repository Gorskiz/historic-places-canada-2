import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import iconShadow from 'leaflet/dist/images/marker-shadow.png'

// Each map route can be opened directly, so shared Leaflet setup belongs here.
L.Marker.prototype.options.icon = L.icon({
  iconUrl: '/map-pin.svg',
  shadowUrl: iconShadow,
  iconSize: [26, 38],
  iconAnchor: [13, 38],
  popupAnchor: [0, -32],
})
