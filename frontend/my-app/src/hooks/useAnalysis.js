import { useState, useCallback } from 'react'
import { streamImageAnalysis, streamBarcodeAnalysis, parseSSEChunk } from '../services/api.js'
import { IMAGE_STEPS, BARCODE_STEPS } from '../utils/constants.js'

/**
 * useAnalysis — manages the full SSE analysis flow.
 *
 * Returns:
 *   phase        — 'idle' | 'loading' | 'done' | 'error'
 *   completedSteps — string[]
 *   activeStep   — string | null
 *   streamText   — latest status message string
 *   errorMsg     — error string if phase === 'error'
 *   labelData    — extracted label object
 *   analysis     — AI analysis object
 *   runImage     — (file, profile) => Promise<void>
 *   runBarcode   — (barcode, profile) => Promise<void>
 *   reset        — () => void
 */
export function useAnalysis() {
  const [phase,          setPhase]    = useState('idle')
  const [completedSteps, setCompleted] = useState([])
  const [activeStep,     setActive]   = useState(null)
  const [streamText,     setStream]   = useState('')
  const [errorMsg,       setError]    = useState('')
  const [labelData,      setLabel]    = useState(null)
  const [analysis,       setAnalysis] = useState(null)

  const reset = useCallback(() => {
    setPhase('idle')
    setCompleted([])
    setActive(null)
    setStream('')
    setError('')
    setLabel(null)
    setAnalysis(null)
  }, [])

  const processStream = useCallback(async (reader, isBarcode = false) => {
    const decoder = new TextDecoder()
    let buffer = ''
    let lData  = null
    let aData  = null

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const parts = buffer.split('\n\n')
      buffer = parts.pop()

      for (const part of parts) {
        const parsed = parseSSEChunk(part)
        if (!parsed) continue
        const { event, data } = parsed

        if (event === 'progress') {
          setActive(data.step)
          setStream(data.message)
        }

        if (event === 'preScore') {
          setCompleted(prev => [...new Set([...prev, 'preprocessing', 'ocr', 'preScore'])])
          setStream(`Pre-score: ${data.score}/100 (Grade ${data.grade})`)
        }

        if (event === 'labelData') {
          lData = data
          setLabel(data)
          const count = data.ingredients?.length ?? 0
          setStream(`Label read — ${count} ingredient${count !== 1 ? 's' : ''} found`)
        }

        if (event === 'analysis') {
          aData = data
          setAnalysis(data)
          setCompleted(prev => [
            ...new Set([...prev, ...(isBarcode
              ? ['lookup', 'analyzing']
              : ['preprocessing', 'ocr', 'preScore', 'analyzing']
            )])
          ])
          setStream(`Analysis complete — Grade ${data.grade} (${data.overallScore}/100)`)
        }

        if (event === 'error') {
          setError(data.message)
          setPhase('error')
          return { labelData: lData, analysis: aData }
        }

        if (event === 'complete') {
          setCompleted(prev => [...new Set([...prev, 'done'])])
          setActive('done')
          setPhase('done')
          return { labelData: lData, analysis: aData }
        }
      }
    }

    return { labelData: lData, analysis: aData }
  }, [])

  const runImage = useCallback(async (file, profile = {}) => {
    reset()
    setPhase('loading')
    try {
      const reader = await streamImageAnalysis(file, profile)
      return await processStream(reader, false)
    } catch (err) {
      setError(err.message)
      setPhase('error')
    }
  }, [processStream, reset])

  const runBarcode = useCallback(async (barcode, profile = {}) => {
    reset()
    setPhase('loading')
    try {
      const reader = await streamBarcodeAnalysis(barcode, profile)
      return await processStream(reader, true)
    } catch (err) {
      setError(err.message)
      setPhase('error')
    }
  }, [processStream, reset])

  const steps = phase !== 'idle'
    ? (activeStep && BARCODE_STEPS.some(s => s.key === activeStep) && !IMAGE_STEPS.some(s => s.key === activeStep)
        ? BARCODE_STEPS : IMAGE_STEPS)
    : IMAGE_STEPS

  return {
    phase, completedSteps, activeStep, streamText, errorMsg,
    labelData, analysis, steps,
    runImage, runBarcode, reset,
  }
}