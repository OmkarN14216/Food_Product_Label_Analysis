import { useState, useRef, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { IMAGE_STEPS, BARCODE_STEPS } from '../utils/constants.js'
import { streamImageAnalysis, streamBarcodeAnalysis, parseSSEChunk } from '../services/api.js'
import ProfileForm from '../components/scanner/ProfileForm.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'

// ── Mini upload zone ──────────────────────────────────────────────────────────
function UploadZone({ label, sublabel, required, file, preview, onFile, onClear, accent }) {
  const inputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    e.currentTarget.style.borderColor = accent ? 'rgba(75,226,119,0.3)' : 'rgba(61,68,61,0.3)'
    const f = e.dataTransfer.files[0]
    if (f?.type.startsWith('image/')) onFile(f)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: 0 }}>
      {/* Label row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '13px',
          color: '#dce4e2', margin: 0, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </p>
        {required
          ? <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '9999px',
              fontFamily: 'Manrope, sans-serif', fontWeight: 700,
              backgroundColor: 'rgba(75,226,119,0.12)', color: '#4be277' }}>Required</span>
          : <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '9999px',
              fontFamily: 'Manrope, sans-serif', fontWeight: 600,
              backgroundColor: 'rgba(134,149,133,0.1)', color: '#869585' }}>Optional</span>
        }
      </div>

      {/* Sublabel */}
      <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '12px',
        color: '#6b8070', margin: '0 0 4px' }}>
        {sublabel}
      </p>

      {/* Drop zone */}
      <div
        onClick={() => !preview && inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={e => {
          e.preventDefault()
          e.currentTarget.style.borderColor = '#4be277'
          e.currentTarget.style.backgroundColor = 'rgba(75,226,119,0.05)'
        }}
        onDragLeave={e => {
          e.currentTarget.style.borderColor = accent ? 'rgba(75,226,119,0.25)' : 'rgba(61,68,61,0.3)'
          e.currentTarget.style.backgroundColor = '#08100f'
        }}
        style={{
          position: 'relative', borderRadius: '14px', overflow: 'hidden',
          minHeight: '160px', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: '10px',
          cursor: preview ? 'default' : 'pointer', transition: 'all 0.2s',
          backgroundColor: '#08100f',
          border: `2px dashed ${accent ? 'rgba(75,226,119,0.25)' : 'rgba(61,68,61,0.3)'}`,
        }}>

        {preview ? (
          <>
            <img src={preview} alt={label}
              style={{ position: 'absolute', inset: 0, width: '100%',
                height: '100%', objectFit: 'contain', padding: '8px' }} />
            {/* Remove btn */}
            <button onClick={e => { e.stopPropagation(); onClear() }}
              style={{ position: 'absolute', top: '8px', right: '8px',
                width: '28px', height: '28px', borderRadius: '50%', border: 'none',
                cursor: 'pointer', display: 'flex', alignItems: 'center',
                justifyContent: 'center', zIndex: 2,
                backgroundColor: 'rgba(224,82,82,0.25)', color: '#e05252' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
            </button>
          </>
        ) : (
          <>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px',
              backgroundColor: accent ? 'rgba(75,226,119,0.1)' : '#192120',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="material-symbols-outlined"
                style={{ fontSize: '24px', color: accent ? '#4be277' : '#6b8070' }}>
                {accent ? 'add_photo_alternate' : 'upload_file'}
              </span>
            </div>
            <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
              color: accent ? '#bccbb9' : '#6b8070', margin: 0, textAlign: 'center',
              paddingInline: '12px' }}>
              Drop or click to upload
            </p>
          </>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*"
        className="hidden" style={{ display: 'none' }}
        onChange={e => { const f = e.target.files[0]; if (f) onFile(f) }} />
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ScanPage() {
  const navigate       = useNavigate()
  const [searchParams] = useSearchParams()

  const [activeTab, setActiveTab] = useState(
    searchParams.get('tab') === 'barcode' ? 'barcode' : 'upload'
  )

  // Back/label image (required)
  const [backFile,    setBackFile]    = useState(null)
  const [backPreview, setBackPreview] = useState(null)

  // Front image (optional — unlocks Label Lies)
  const [frontFile,    setFrontFile]    = useState(null)
  const [frontPreview, setFrontPreview] = useState(null)

  const [barcode, setBarcode] = useState('')
  const [profile, setProfile] = useState({
    diabetic: false, hypertensive: false, celiac: false,
    lactoseIntolerant: false, vegan: false, pregnant: false,
  })

  // SSE state
  const [phase,          setPhase]      = useState('idle')
  const [completedSteps, setCompleted]  = useState([])
  const [activeStep,     setActiveStep] = useState(null)
  const [streamText,     setStreamText] = useState('')
  const [errorMsg,       setErrorMsg]   = useState('')

  const toggleProfile = (key) => setProfile(p => ({ ...p, [key]: !p[key] }))

  // ── SSE runner ──
  const runStream = useCallback(async (readerPromise, isBarcode) => {
    setPhase('loading')
    setCompleted([]); setActiveStep(null); setStreamText(''); setErrorMsg('')

    let labelData = null
    let analysis  = null

    try {
      const reader  = await readerPromise
      const decoder = new TextDecoder()
      let buffer    = ''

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

          if (event === 'progress') { setActiveStep(data.step); setStreamText(data.message) }
          if (event === 'preScore') {
            setCompleted(p => [...new Set([...p, 'preprocessing', 'ocr', 'preScore'])])
            setStreamText(`Pre-score: ${data.score}/100 (Grade ${data.grade})`)
          }
          if (event === 'labelData') {
            labelData = data
            setStreamText(`Label read — ${data.ingredients?.length ?? 0} ingredients found`)
          }
          if (event === 'analysis') {
            analysis = data
            setCompleted(p => [...new Set([...p,
              ...(isBarcode
                ? ['lookup', 'analyzing']
                : ['preprocessing', 'ocr', 'preScore', 'analyzing'])
            ])])
            setStreamText(`Analysis complete — Grade ${data.grade} (${data.overallScore}/100)`)
          }
          if (event === 'error') { setErrorMsg(data.message); setPhase('error'); return }
          if (event === 'complete') {
            setCompleted(p => [...new Set([...p, 'done'])])
            setActiveStep('done')
            setTimeout(() => navigate('/results', { state: { labelData, analysis } }), 600)
            return
          }
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Network error — is the backend running on port 3001?')
      setPhase('error')
    }
  }, [navigate])

  const handleAnalyze = () => {
    if (activeTab === 'upload' && backFile) {
      const formData = new FormData()
      formData.append('label', backFile)
      if (frontFile) formData.append('labelFront', frontFile)
      formData.append('profile', JSON.stringify(profile))

      const readerPromise = fetch('/api/analyze/image', {
        method: 'POST', body: formData,
      }).then(res => {
        if (!res.ok) return res.json().then(d => { throw new Error(d.error ?? 'Analysis failed') })
        return res.body.getReader()
      })

      runStream(readerPromise, false)
    }

    if (activeTab === 'barcode' && barcode.trim()) {
      const readerPromise = fetch('/api/analyze/barcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ barcode: barcode.trim(), profile }),
      }).then(res => {
        if (!res.ok) return res.json().then(d => { throw new Error(d.error ?? 'Analysis failed') })
        return res.body.getReader()
      })

      runStream(readerPromise, true)
    }
  }

  const handleReset = () => {
    setPhase('idle')
    setBackFile(null); setBackPreview(null)
    setFrontFile(null); setFrontPreview(null)
    setBarcode(''); setCompleted([])
    setActiveStep(null); setStreamText(''); setErrorMsg('')
  }

  const canSubmit = activeTab === 'upload' ? !!backFile : !!barcode.trim()
  const steps     = activeTab === 'barcode' ? BARCODE_STEPS : IMAGE_STEPS

  return (
    <main style={{ backgroundColor: '#0d1514', minHeight: '100vh',
      paddingTop: '96px', paddingBottom: '80px' }}>

      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'radial-gradient(circle, #3d4a3d 1px, transparent 1px)',
        backgroundSize: '24px 24px', opacity: 0.07,
      }} />

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 24px',
        position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '11px',
            letterSpacing: '0.15em', textTransform: 'uppercase',
            color: '#4be277', marginBottom: '10px' }}>
            Precision Analysis
          </p>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(32px, 6vw, 52px)', color: '#dce4e2',
            letterSpacing: '-0.02em', lineHeight: 1.1, margin: 0 }}>
            Analyze Your Health.
          </h1>
        </div>

        {/* ── IDLE ── */}
        {phase === 'idle' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

            {/* Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ display: 'flex', padding: '4px', borderRadius: '9999px',
                backgroundColor: '#151d1c', gap: '4px' }}>
                {['upload', 'barcode'].map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)} style={{
                    padding: '10px 28px', borderRadius: '9999px',
                    fontFamily: 'Manrope, sans-serif', fontWeight: 700,
                    fontSize: '13px', cursor: 'pointer', border: 'none', transition: 'all 0.2s',
                    background: activeTab === tab ? 'linear-gradient(135deg,#4be277,#22c55e)' : 'transparent',
                    color: activeTab === tab ? '#003915' : '#9ca3af',
                  }}>
                    {tab === 'upload' ? 'Upload Photos' : 'Scan Barcode'}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload tab — two zones */}
            {activeTab === 'upload' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* Two upload zones side by side */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <UploadZone
                    label="Back / Label"
                    sublabel="Ingredients list + nutrition table"
                    required={true}
                    accent={true}
                    file={backFile} preview={backPreview}
                    onFile={f => { setBackFile(f); setBackPreview(URL.createObjectURL(f)) }}
                    onClear={() => { setBackFile(null); setBackPreview(null) }}
                  />
                  <UploadZone
                    label="Front of pack"
                    sublabel="Brand name + marketing claims"
                    required={false}
                    accent={false}
                    file={frontFile} preview={frontPreview}
                    onFile={f => { setFrontFile(f); setFrontPreview(URL.createObjectURL(f)) }}
                    onClear={() => { setFrontFile(null); setFrontPreview(null) }}
                  />
                </div>

                {/* Label Lies hint */}
                {!frontFile && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '12px 16px', borderRadius: '12px',
                    backgroundColor: 'rgba(75,226,119,0.05)',
                    border: '1px solid rgba(75,226,119,0.12)' }}>
                    <span className="material-symbols-outlined"
                      style={{ fontSize: '18px', color: '#4be277', flexShrink: 0 }}>
                      policy
                    </span>
                    <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                      color: '#6b8070', margin: 0, lineHeight: 1.5 }}>
                      Add the <strong style={{ color: '#bccbb9' }}>front of pack</strong> to
                      unlock <strong style={{ color: '#4be277' }}>Label Lies Detector</strong> —
                      we'll check if the marketing claims match what's actually in the product.
                    </p>
                  </div>
                )}

                {/* Confirmation when both uploaded */}
                {frontFile && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '12px 16px', borderRadius: '12px',
                    backgroundColor: 'rgba(75,226,119,0.08)',
                    border: '1px solid rgba(75,226,119,0.2)' }}>
                    <span className="material-symbols-outlined"
                      style={{ fontSize: '18px', color: '#4be277',
                        flexShrink: 0, fontVariationSettings: "'FILL' 1" }}>
                      check_circle
                    </span>
                    <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                      color: '#4be277', margin: 0, fontWeight: 600 }}>
                      Both images uploaded — Label Lies Detector enabled
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Barcode tab */}
            {activeTab === 'barcode' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <span className="material-symbols-outlined" style={{
                    position: 'absolute', left: '18px', top: '50%',
                    transform: 'translateY(-50%)', color: '#4be277', fontSize: '22px' }}>
                    qr_code_scanner
                  </span>
                  <input type="text" value={barcode}
                    onChange={e => setBarcode(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && canSubmit && handleAnalyze()}
                    placeholder="Enter barcode e.g. 5449000000996"
                    style={{ width: '100%', paddingLeft: '52px', paddingRight: '20px',
                      paddingTop: '18px', paddingBottom: '18px', borderRadius: '16px',
                      fontSize: '16px', fontFamily: 'Manrope, sans-serif',
                      backgroundColor: '#192120',
                      border: '1px solid rgba(61,68,61,0.4)', color: '#dce4e2', outline: 'none' }} />
                </div>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '12px', color: '#869585' }}>
                  Try: 5449000000996 (Coca-Cola) · 7622210449283 (Oreos)
                </p>
                {/* Barcode note about Label Lies */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '10px 14px', borderRadius: '10px',
                  backgroundColor: '#151d1c', border: '1px solid rgba(61,68,61,0.2)' }}>
                  <span className="material-symbols-outlined"
                    style={{ fontSize: '16px', color: '#869585', flexShrink: 0 }}>
                    info
                  </span>
                  <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '12px',
                    color: '#6b8070', margin: 0 }}>
                    Label Lies Detector requires photo upload — not available for barcode scans.
                  </p>
                </div>
              </div>
            )}

            {/* Profile form */}
            <ProfileForm profile={profile} onChange={toggleProfile} />

            {/* Analyze button */}
            <button onClick={handleAnalyze} disabled={!canSubmit} style={{
              width: '100%', padding: '20px', borderRadius: '9999px', border: 'none',
              fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '18px',
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              transition: 'all 0.2s',
              background: canSubmit ? 'linear-gradient(135deg,#4be277,#22c55e)' : '#192120',
              color: canSubmit ? '#003915' : '#6b8070',
              boxShadow: canSubmit ? '0 24px 48px rgba(75,226,119,0.2)' : 'none',
            }}>
              <span className="material-symbols-outlined">analytics</span>
              {frontFile ? 'Analyze + Check Label Claims' : 'Analyze Label'}
            </button>
          </div>
        )}

        {/* ── LOADING ── */}
        {phase === 'loading' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <ProgressBar steps={steps} completed={completedSteps} activeStep={activeStep} />
            <div style={{ padding: '28px', borderRadius: '16px', minHeight: '140px',
              backgroundColor: '#192120', border: '1px solid rgba(61,68,61,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <span className="material-symbols-outlined"
                  style={{ color: '#4be277', fontSize: '16px',
                    fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                <span style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700,
                  fontSize: '11px', letterSpacing: '0.12em',
                  textTransform: 'uppercase', color: '#4be277' }}>Live Analysis</span>
              </div>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '15px',
                lineHeight: 1.7, color: '#bccbb9', margin: 0 }}>
                {streamText || 'Starting…'}
              </p>
              <span style={{ display: 'inline-block', width: '8px', height: '18px',
                backgroundColor: '#4be277', marginLeft: '4px', verticalAlign: 'middle',
                animation: 'blink 1s step-end infinite' }} />
            </div>
          </div>
        )}

        {/* ── ERROR ── */}
        {phase === 'error' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '24px', borderRadius: '16px',
              backgroundColor: '#2e0808', border: '1px solid rgba(224,82,82,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span className="material-symbols-outlined" style={{ color: '#e05252' }}>error</span>
                <p style={{ fontFamily: 'Epilogue, sans-serif', fontWeight: 700,
                  fontSize: '16px', color: '#e05252', margin: 0 }}>Analysis Failed</p>
              </div>
              <p style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9', margin: 0 }}>{errorMsg}</p>
            </div>
            <button onClick={handleReset} style={{
              width: '100%', padding: '16px', borderRadius: '9999px', cursor: 'pointer',
              fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '16px',
              background: 'transparent', color: '#4be277',
              border: '2px solid rgba(75,226,119,0.4)',
            }}>
              Try Again
            </button>
          </div>
        )}
      </div>

      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>
    </main>
  )
}