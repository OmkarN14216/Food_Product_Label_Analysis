import { useState, useRef, useCallback } from 'react'

/**
 * useCamera — manages WebRTC camera lifecycle.
 *
 * Returns:
 *   videoRef    — ref to attach to <video> element
 *   status      — 'idle' | 'starting' | 'active' | 'error'
 *   errorMsg    — string
 *   startCamera — () => Promise<void>
 *   stopCamera  — () => void
 */
export function useCamera() {
  const videoRef  = useRef(null)
  const streamRef = useRef(null)
  const [status,   setStatus]   = useState('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const startCamera = useCallback(async () => {
    setStatus('starting')
    setErrorMsg('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // prefer rear camera on mobile
          width:  { ideal: 1280 },
          height: { ideal: 720  },
        },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setStatus('active')
    } catch (err) {
      let msg = 'Camera access failed.'
      if (err.name === 'NotAllowedError')  msg = 'Camera access denied. Please allow camera permissions in your browser settings.'
      if (err.name === 'NotFoundError')    msg = 'No camera found on this device.'
      if (err.name === 'NotReadableError') msg = 'Camera is already in use by another application.'
      setErrorMsg(msg)
      setStatus('error')
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setStatus('idle')
  }, [])

  return { videoRef, status, errorMsg, startCamera, stopCamera }
}