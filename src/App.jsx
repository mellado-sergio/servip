import { useCallback, useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import MapView from './components/MapView'
import AddStickerModal from './components/AddStickerModal'
import Toast from './components/Toast'
import { supabase } from './supabaseClient'
import { resizeImage } from './utils/imageResize'
import { useStickerIcon } from './hooks/useStickerIcon'
import './App.css'

export default function App() {
  const [pins, setPins] = useState([])
  const [loadingPins, setLoadingPins] = useState(true)
  const [addMode, setAddMode] = useState(false)
  const [pendingPin, setPendingPin] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [modalError, setModalError] = useState(null)
  const [toast, setToast] = useState(null)

  const icon = useStickerIcon()

  useEffect(() => {
    async function fetchPins() {
      const { data, error } = await supabase
        .from('stickers')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) {
        console.error(error)
        setToast({ type: 'error', message: 'No se pudieron cargar las pegatinas.' })
      } else {
        setPins(data)
      }
      setLoadingPins(false)
    }

    fetchPins()
  }, [])

  const handleToggleAddMode = () => {
    setAddMode((prev) => !prev)
  }

  const handleMapClick = useCallback((latlng) => {
    setPendingPin({ lat: latlng.lat, lng: latlng.lng })
    setAddMode(false)
  }, [])

  const handleCancelModal = () => {
    if (uploading) return
    setPendingPin(null)
    setModalError(null)
  }

  const handleConfirmModal = async (file) => {
    if (!pendingPin) return
    setUploading(true)
    setModalError(null)

    try {
      const blob = await resizeImage(file, { maxSize: 1200, quality: 0.8 })
      const fileName = `${uuidv4()}.jpg`

      const { error: uploadError } = await supabase.storage
        .from('photos')
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
        })

      if (uploadError) throw uploadError

      const {
        data: { publicUrl },
      } = supabase.storage.from('photos').getPublicUrl(fileName)

      const { data: inserted, error: insertError } = await supabase
        .from('stickers')
        .insert({ lat: pendingPin.lat, lng: pendingPin.lng, photo_url: publicUrl })
        .select()
        .single()

      if (insertError) throw insertError

      setPins((prev) => [...prev, inserted])
      setPendingPin(null)
      setToast({ type: 'success', message: '¡Pegatina guardada!' })
    } catch (err) {
      console.error(err)
      setModalError('No se pudo guardar la pegatina. Inténtalo de nuevo.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="app">
      <MapView
        pins={pins}
        pendingPin={pendingPin}
        addMode={addMode}
        onMapClick={handleMapClick}
        icon={icon}
      />

      <div className="sticker-counter">
        {loadingPins ? '…' : `${pins.length} pegatina${pins.length === 1 ? '' : 's'}`}
      </div>

      {addMode && (
        <div className="add-hint">Toca el mapa donde has pegado la pegatina</div>
      )}

      <button
        type="button"
        className={`add-fab${addMode ? ' add-fab--active' : ''}`}
        onClick={handleToggleAddMode}
      >
        {addMode ? '✕ Cancelar' : '＋ Añadir pegatina'}
      </button>

      {pendingPin && (
        <AddStickerModal
          onConfirm={handleConfirmModal}
          onCancel={handleCancelModal}
          uploading={uploading}
          error={modalError}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
