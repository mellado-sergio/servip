import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'

const EUROPE_CENTER = [50, 15]
const DEFAULT_ZOOM = 4

function ClickHandler({ addMode, onMapClick }) {
  useMapEvents({
    click(event) {
      if (addMode) {
        onMapClick(event.latlng)
      }
    },
  })
  return null
}

export default function MapView({ pins, pendingPin, addMode, onMapClick, icon }) {
  return (
    <MapContainer
      center={EUROPE_CENTER}
      zoom={DEFAULT_ZOOM}
      minZoom={2}
      worldCopyJump
      className={`map${addMode ? ' map--adding' : ''}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <ClickHandler addMode={addMode} onMapClick={onMapClick} />

      {pins.map((pin) => (
        <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={icon}>
          <Popup minWidth={220} maxWidth={280}>
            <div className="popup-content">
              <img src={pin.photo_url} alt="Pegatina" className="popup-photo" />
              <p className="popup-date">
                {new Date(pin.created_at).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}

      {pendingPin && (
        <Marker position={[pendingPin.lat, pendingPin.lng]} icon={icon} opacity={0.6} />
      )}
    </MapContainer>
  )
}
