import { useRef, useCallback } from 'react'

export default function ImageUploader({ file, preview, onFile }) {
  const inputRef = useRef(null)

  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) return
    onFile(f)
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    handleFile(e.dataTransfer.files[0])
  }, [])

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={onDrop}
      onDragOver={e => e.preventDefault()}
      className="group relative flex flex-col items-center justify-center cursor-pointer rounded-2xl overflow-hidden transition-all duration-200"
      style={{
        minHeight: '200px',
        backgroundColor: '#08100f',
        border: '2px dashed rgba(61,68,61,0.4)',
      }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(75,226,119,0.4)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(61,68,61,0.4)'}>

      {preview ? (
        <>
          <img src={preview} alt="Label preview"
            className="absolute inset-0 w-full h-full object-contain p-4" />
          <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: '#192120', color: '#4be277', fontFamily: 'Manrope, sans-serif' }}>
            {file.name.length > 28 ? file.name.slice(0, 28) + '…' : file.name}
          </div>
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold"
            style={{ backgroundColor: 'rgba(75,226,119,0.1)', color: '#4be277', border: '1px solid rgba(75,226,119,0.2)', fontFamily: 'Manrope, sans-serif' }}>
            Click to change
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 p-10 text-center">
          <div className="p-5 rounded-full transition-colors duration-200"
            style={{ backgroundColor: '#192120' }}>
            <span className="material-symbols-outlined text-4xl" style={{ color: '#4be277' }}>
              cloud_upload
            </span>
          </div>
          <div>
            <p className="text-lg font-semibold"
              style={{ fontFamily: 'Epilogue, sans-serif', color: '#dce4e2' }}>
              Drop your label photo here or click to browse
            </p>
            <p className="text-sm mt-1 uppercase tracking-wider"
              style={{ fontFamily: 'Manrope, sans-serif', color: '#869585' }}>
              Supports JPG, PNG, WEBP · Max 8MB
            </p>
          </div>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*"
        onChange={e => handleFile(e.target.files[0])} className="hidden" />
    </div>
  )
}