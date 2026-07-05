import { useRef, useState } from 'react'

export default function AddStickerModal({ onConfirm, onCancel, uploading, error }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const inputRef = useRef(null)

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0]
    if (!selected) return
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
  }

  const handleConfirm = () => {
    if (!file || uploading) return
    onConfirm(file)
  }

  return (
    <div className="modal-overlay" onClick={uploading ? undefined : onCancel}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          disabled={uploading}
          aria-label="Cerrar"
        >
          ✕
        </button>

        <h2 className="modal-title">Nueva pegatina</h2>
        <p className="modal-subtitle">Sube una foto de la pegatina que has pegado aquí.</p>

        {preview ? (
          <img src={preview} alt="Previsualización" className="modal-preview" />
        ) : (
          <button
            type="button"
            className="modal-pick-btn"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            📷 Elegir foto
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          hidden
        />

        {preview && (
          <button
            type="button"
            className="modal-retake-btn"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            Cambiar foto
          </button>
        )}

        {error && <p className="modal-error">{error}</p>}

        <div className="modal-actions">
          <button
            type="button"
            className="modal-btn modal-btn--cancel"
            onClick={onCancel}
            disabled={uploading}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="modal-btn modal-btn--confirm"
            onClick={handleConfirm}
            disabled={!file || uploading}
          >
            {uploading ? 'Subiendo…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}
