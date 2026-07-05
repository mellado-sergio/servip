import { useEffect, useState } from 'react'
import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const DEFAULT_ICON = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const CUSTOM_ICON_URL = '/escudo.png'

// Usa el escudo del equipo como icono si /public/escudo.png existe;
// si no, cae al marcador por defecto de Leaflet.
export function useStickerIcon() {
  const [icon, setIcon] = useState(DEFAULT_ICON)

  useEffect(() => {
    let cancelled = false
    const img = new Image()

    img.onload = () => {
      if (cancelled) return
      setIcon(
        L.icon({
          iconUrl: CUSTOM_ICON_URL,
          iconSize: [42, 42],
          iconAnchor: [21, 40],
          popupAnchor: [0, -36],
        })
      )
    }

    img.src = CUSTOM_ICON_URL

    return () => {
      cancelled = true
    }
  }, [])

  return icon
}
