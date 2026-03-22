import { useEffect, useRef, useState } from 'react'

// ZXing barcode scanner using live camera feed
export default function CameraScanner({ onBarcode, onClose }) {
  const videoRef   = useRef(null)
  const streamRef  = useRef(null)
  const [error, setError] = useState(null)
  const [scanning, setScanning] = useState(true)

  useEffect(() => {
    let codeReader = null

    async function startCamera() {
      try {
        // Dynamically import ZXing to avoid SSR issues
        const { BrowserMultiFormatReader } = await import('@zxing/library')
        codeReader = new BrowserMultiFormatReader()

        const devices = await codeReader.listVideoInputDevices()
        const deviceId = devices[devices.length - 1]?.deviceId // prefer back camera

        await codeReader.decodeFromVideoDevice(deviceId, videoRef.current, (result, err) => {
          if (result && scanning) {
            setScanning(false)
            onBarcode(result.getText())
          }
        })
      } catch (err) {
        setError('Camera access denied or not available. Use the upload option instead.')
        console.warn('[CameraScanner]', err.message)
      }
    }

    startCamera()

    return () => {
      if (codeReader) codeReader.reset()
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  return (
    <div className="space-y-4">
      <div className="relative rounded-2xl overflow-hidden"
        style={{ backgroundColor: '#08100f', minHeight: '280px' }}>

        {error ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4 p-8 text-center">
            <span className="material-symbols-outlined text-4xl" style={{ color: '#e05252' }}>
              no_photography
            </span>
            <p className="text-sm" style={{ color: '#bccbb9', fontFamily: 'Manrope, sans-serif' }}>
              {error}
            </p>
          </div>
        ) : (
          <>
            <video ref={videoRef} className="w-full rounded-2xl" autoPlay playsInline muted />
            {/* Scan overlay frame */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-40 border-2 rounded-xl relative"
                style={{ borderColor: 'rgba(75,226,119,0.6)' }}>
                {/* Corner accents */}
                {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map(pos => (
                  <div key={pos} className={`absolute w-6 h-6 border-2`}
                    style={{
                      borderColor: '#4be277',
                      top:    pos.includes('top')    ? '-2px' : 'auto',
                      bottom: pos.includes('bottom') ? '-2px' : 'auto',
                      left:   pos.includes('left')   ? '-2px' : 'auto',
                      right:  pos.includes('right')  ? '-2px' : 'auto',
                      borderRight:  pos.includes('left')  ? 'none' : undefined,
                      borderLeft:   pos.includes('right') ? 'none' : undefined,
                      borderBottom: pos.includes('top')   ? 'none' : undefined,
                      borderTop:    pos.includes('bottom')? 'none' : undefined,
                    }} />
                ))}
                {/* Scan line */}
                <div className="absolute left-0 right-0 h-0.5 animate-bounce"
                  style={{ backgroundColor: '#4be277', top: '50%', opacity: 0.8 }} />
              </div>
            </div>
          </>
        )}
      </div>

      <p className="text-center text-sm uppercase tracking-widest"
        style={{ fontFamily: 'Manrope, sans-serif', color: '#869585' }}>
        Point camera at barcode
      </p>

      <button onClick={onClose}
        className="w-full py-3 rounded-full font-bold text-sm uppercase tracking-widest transition-colors"
        style={{
          fontFamily: 'Manrope, sans-serif',
          border: '1px solid rgba(61,68,61,0.4)',
          color: '#869585',
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#dce4e2'}
        onMouseLeave={e => e.currentTarget.style.color = '#869585'}>
        Cancel
      </button>
    </div>
  )
}