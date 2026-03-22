import { useState, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import ImageUploader from '../components/scanner/ImageUploader.jsx'

// ── Small product input card ──────────────────────────────────────────────────
function ProductInput({ label, file, preview, barcode, inputMode,
  onFile, onClear, onBarcode, onModeChange, done, productName, grade }) {

  const gradeColor = { A:'#4be277', B:'#6fcf97', C:'#f5a623', D:'#eb7134', E:'#e05252' }

  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '18px',
        color: '#dce4e2', margin: 0 }}>
        {label}
      </p>

      {done ? (
        // ── Done state ──
        <div style={{ padding: '20px', borderRadius: '14px', textAlign: 'center',
          backgroundColor: 'rgba(75,226,119,0.08)', border: '1px solid rgba(75,226,119,0.2)' }}>
          <div style={{ fontSize: '40px', fontFamily: 'Syne, sans-serif', fontWeight: 800,
            color: gradeColor[grade] ?? '#4be277' }}>
            {grade}
          </div>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
            color: '#bccbb9', margin: '6px 0 0' }}>
            {productName ?? 'Product analysed'}
          </p>
        </div>
      ) : (
        <>
          {/* Mode tabs */}
          <div style={{ display: 'flex', gap: '4px', padding: '3px',
            backgroundColor: '#151d1c', borderRadius: '9999px', width: 'fit-content' }}>
            {['upload', 'barcode'].map(m => (
              <button key={m} onClick={() => onModeChange(m)}
                style={{ padding: '6px 16px', borderRadius: '9999px', border: 'none',
                  cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontWeight: 700,
                  fontSize: '12px', transition: 'all 0.15s',
                  background: inputMode === m ? 'linear-gradient(135deg,#4be277,#22c55e)' : 'transparent',
                  color: inputMode === m ? '#003915' : '#9ca3af' }}>
                {m === 'upload' ? 'Photo' : 'Barcode'}
              </button>
            ))}
          </div>

          {inputMode === 'upload' ? (
            <ImageUploader file={file} preview={preview} onFile={onFile} onClear={onClear} />
          ) : (
            <div style={{ position: 'relative' }}>
              <span className="material-symbols-outlined" style={{
                position: 'absolute', left: '14px', top: '50%',
                transform: 'translateY(-50%)', color: '#4be277', fontSize: '20px' }}>
                qr_code_scanner
              </span>
              <input type="text" value={barcode} onChange={e => onBarcode(e.target.value)}
                placeholder="Enter barcode…"
                style={{ width: '100%', paddingLeft: '44px', paddingRight: '14px',
                  paddingTop: '14px', paddingBottom: '14px', borderRadius: '12px',
                  fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                  backgroundColor: '#192120', border: '1px solid rgba(61,68,61,0.4)',
                  color: '#dce4e2', outline: 'none' }} />
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Comparison row ────────────────────────────────────────────────────────────
function CompareRow({ category }) {
  const winnerColor = (side) => {
    if (category.winner === 'tie') return '#f5a623'
    return category.winner === side ? '#4be277' : '#869585'
  }
  const isWinner = (side) => category.winner !== 'tie' && category.winner === side

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr',
      gap: '12px', alignItems: 'center', padding: '14px 0',
      borderBottom: '1px solid rgba(61,68,61,0.2)' }}>

      {/* Product A value */}
      <div style={{ textAlign: 'right' }}>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: isWinner('A') ? 700 : 400,
          fontSize: '14px', color: winnerColor('A'), margin: 0 }}>
          {category.valueA}
          {isWinner('A') && (
            <span className="material-symbols-outlined"
              style={{ fontSize: '16px', color: '#4be277', marginLeft: '4px',
                verticalAlign: 'middle', fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          )}
        </p>
      </div>

      {/* Category label */}
      <div style={{ textAlign: 'center', minWidth: '110px' }}>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 600, fontSize: '11px',
          color: '#869585', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
          {category.name}
        </p>
        {category.winner === 'tie' && (
          <span style={{ fontSize: '10px', color: '#f5a623', fontFamily: 'Manrope, sans-serif' }}>
            tie
          </span>
        )}
      </div>

      {/* Product B value */}
      <div style={{ textAlign: 'left' }}>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: isWinner('B') ? 700 : 400,
          fontSize: '14px', color: winnerColor('B'), margin: 0 }}>
          {isWinner('B') && (
            <span className="material-symbols-outlined"
              style={{ fontSize: '16px', color: '#4be277', marginRight: '4px',
                verticalAlign: 'middle', fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          )}
          {category.valueB}
        </p>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ComparePage() {
  const navigate = useNavigate()
  const { state } = useLocation()

  // Pre-fill product A from results page if navigated from there
  const prefillA = state?.productA ?? null

  const [modeA, setModeA] = useState('upload')
  const [modeB, setModeB] = useState('upload')
  const [fileA, setFileA] = useState(null); const [previewA, setPreviewA] = useState(null)
  const [fileB, setFileB] = useState(null); const [previewB, setPreviewB] = useState(null)
  const [barcodeA, setBarcodeA] = useState('')
  const [barcodeB, setBarcodeB] = useState('')

  const [phase,      setPhase]      = useState(prefillA ? 'inputB' : 'input') // input | inputB | loading | done | error
  const [streamMsg,  setStreamMsg]  = useState('')
  const [productA,   setProductA]   = useState(prefillA)
  const [productB,   setProductB]   = useState(null)
  const [comparison, setComparison] = useState(null)
  const [errorMsg,   setErrorMsg]   = useState('')

  const canSubmit = () => {
    const aReady = prefillA || (modeA === 'upload' ? !!fileA : !!barcodeA.trim())
    const bReady = modeB === 'upload' ? !!fileB : !!barcodeB.trim()
    return aReady && bReady
  }

  const handleCompare = useCallback(async () => {
    setPhase('loading')
    setStreamMsg('')
    setErrorMsg('')

    const formData = new FormData()
    if (!prefillA) {
      if (modeA === 'upload' && fileA)       formData.append('labelA', fileA)
      else if (modeA === 'barcode')          formData.append('barcodeA', barcodeA.trim())
    } else {
      // Pass prefilled product A as JSON
      formData.append('productAJson', JSON.stringify(prefillA))
    }
    if (modeB === 'upload' && fileB)         formData.append('labelB', fileB)
    else if (modeB === 'barcode')            formData.append('barcodeB', barcodeB.trim())

    try {
      const res     = await fetch('/api/compare', { method: 'POST', body: formData })
      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer    = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop()

        for (const part of parts) {
          const evM = part.match(/event:\s*(.+)/)
          const daM = part.match(/data:\s*(.+)/)
          if (!evM || !daM) continue
          const event = evM[1].trim()
          let data; try { data = JSON.parse(daM[1]) } catch { continue }

          if (event === 'progress')   setStreamMsg(data.message)
          if (event === 'productA')   setProductA(data)
          if (event === 'productB')   setProductB(data)
          if (event === 'comparison') setComparison(data)
          if (event === 'error')      { setErrorMsg(data.message); setPhase('error'); return }
          if (event === 'complete')   setPhase('done')
        }
      }
    } catch (err) {
      setErrorMsg(err.message)
      setPhase('error')
    }
  }, [fileA, fileB, barcodeA, barcodeB, modeA, modeB, prefillA])

  const winnerColor = { A: '#4be277', B: '#4be277', tie: '#f5a623' }
  const gradeColor  = { A:'#4be277', B:'#6fcf97', C:'#f5a623', D:'#eb7134', E:'#e05252' }

  return (
    <main style={{ backgroundColor: '#0d1514', minHeight: '100vh',
      paddingTop: '96px', paddingBottom: '80px' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '0 24px' }}>

        {/* Back */}
        <button onClick={() => navigate(-1)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none',
            border: 'none', cursor: 'pointer', color: '#4be277', marginBottom: '32px',
            fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '12px',
            letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_back</span>
          Back
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '11px',
            letterSpacing: '0.15em', textTransform: 'uppercase', color: '#4be277',
            marginBottom: '10px' }}>
            Head-to-Head
          </p>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(32px, 5vw, 48px)', color: '#dce4e2',
            letterSpacing: '-0.02em', margin: 0 }}>
            Compare Products
          </h1>
        </div>

        {/* ── INPUT PHASE ── */}
        {(phase === 'input' || phase === 'inputB') && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              <ProductInput
                label="Product A"
                file={fileA} preview={previewA}
                barcode={barcodeA} inputMode={modeA}
                onFile={f => { setFileA(f); setPreviewA(URL.createObjectURL(f)) }}
                onClear={() => { setFileA(null); setPreviewA(null) }}
                onBarcode={setBarcodeA}
                onModeChange={setModeA}
                done={!!prefillA}
                productName={prefillA?.labelData?.productName}
                grade={prefillA?.analysis?.grade}
              />
              <ProductInput
                label="Product B"
                file={fileB} preview={previewB}
                barcode={barcodeB} inputMode={modeB}
                onFile={f => { setFileB(f); setPreviewB(URL.createObjectURL(f)) }}
                onClear={() => { setFileB(null); setPreviewB(null) }}
                onBarcode={setBarcodeB}
                onModeChange={setModeB}
                done={false}
              />
            </div>

            <button onClick={handleCompare} disabled={!canSubmit()}
              style={{
                width: '100%', padding: '18px', borderRadius: '9999px', border: 'none',
                cursor: canSubmit() ? 'pointer' : 'not-allowed',
                fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '18px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                background: canSubmit() ? 'linear-gradient(135deg,#4be277,#22c55e)' : '#192120',
                color: canSubmit() ? '#003915' : '#6b8070',
                boxShadow: canSubmit() ? '0 20px 40px rgba(75,226,119,0.2)' : 'none',
                transition: 'all 0.2s',
              }}>
              <span className="material-symbols-outlined">compare_arrows</span>
              Compare Now
            </button>
          </div>
        )}

        {/* ── LOADING PHASE ── */}
        {phase === 'loading' && (
          <div style={{ textAlign: 'center', padding: '60px 0',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%',
              border: '3px solid rgba(75,226,119,0.2)', borderTopColor: '#4be277',
              animation: 'spin 0.9s linear infinite' }} />
            <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '16px', color: '#bccbb9' }}>
              {streamMsg || 'Starting comparison…'}
            </p>
            {productA && (
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px', color: '#4be277' }}>
                Product A analysed ✓
              </p>
            )}
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* ── ERROR PHASE ── */}
        {phase === 'error' && (
          <div style={{ padding: '24px', borderRadius: '16px',
            backgroundColor: '#2e0808', border: '1px solid rgba(224,82,82,0.3)',
            display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ color: '#e05252', fontFamily: 'Manrope, sans-serif' }}>{errorMsg}</p>
            <button onClick={() => setPhase('input')}
              style={{ padding: '10px 24px', borderRadius: '9999px', border: '1px solid rgba(75,226,119,0.3)',
                background: 'none', color: '#4be277', cursor: 'pointer',
                fontFamily: 'Manrope, sans-serif', fontWeight: 700, width: 'fit-content' }}>
              Try again
            </button>
          </div>
        )}

        {/* ── RESULTS PHASE ── */}
        {phase === 'done' && comparison && productA && productB && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

            {/* Winner banner */}
            <div style={{ padding: '24px', borderRadius: '16px', textAlign: 'center',
              background: 'linear-gradient(135deg, rgba(75,226,119,0.1), rgba(34,197,94,0.05))',
              border: '1px solid rgba(75,226,119,0.2)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '40px',
                color: '#4be277', fontVariationSettings: "'FILL' 1" }}>
                emoji_events
              </span>
              <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '24px',
                color: '#dce4e2', margin: '8px 0 4px' }}>
                {comparison.winner === 'tie'
                  ? "It's a tie!"
                  : `${comparison.winner === 'A'
                      ? (productA.labelData?.productName ?? 'Product A')
                      : (productB.labelData?.productName ?? 'Product B')} wins`
                }
              </p>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                color: '#bccbb9', margin: 0 }}>
                {comparison.winnerReason}
              </p>
            </div>

            {/* Product headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center' }}>
              <div style={{ padding: '16px', borderRadius: '14px', textAlign: 'center',
                backgroundColor: '#192120', border: '1px solid rgba(61,68,61,0.3)' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '36px',
                  color: gradeColor[productA.analysis?.grade] ?? '#869585' }}>
                  {productA.analysis?.grade}
                </div>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                  color: '#bccbb9', margin: '4px 0 0' }}>
                  {productA.labelData?.productName ?? 'Product A'}
                </p>
              </div>

              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800,
                fontSize: '18px', color: '#869585', textAlign: 'center' }}>
                VS
              </div>

              <div style={{ padding: '16px', borderRadius: '14px', textAlign: 'center',
                backgroundColor: '#192120', border: '1px solid rgba(61,68,61,0.3)' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '36px',
                  color: gradeColor[productB.analysis?.grade] ?? '#869585' }}>
                  {productB.analysis?.grade}
                </div>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                  color: '#bccbb9', margin: '4px 0 0' }}>
                  {productB.labelData?.productName ?? 'Product B'}
                </p>
              </div>
            </div>

            {/* Category rows */}
            <div style={{ backgroundColor: '#151d1c', borderRadius: '16px', padding: '8px 20px' }}>
              {comparison.categories?.map((cat, i) => (
                <CompareRow key={i} category={cat} />
              ))}
            </div>

            {/* Strengths */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[
                { label: productA.labelData?.productName ?? 'Product A', strengths: comparison.productAStrengths },
                { label: productB.labelData?.productName ?? 'Product B', strengths: comparison.productBStrengths },
              ].map(({ label, strengths }, i) => (
                <div key={i} style={{ padding: '16px', borderRadius: '14px', backgroundColor: '#192120',
                  border: '1px solid rgba(61,68,61,0.2)' }}>
                  <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '13px',
                    color: '#4be277', textTransform: 'uppercase', letterSpacing: '0.08em',
                    margin: '0 0 10px' }}>
                    {label} strengths
                  </p>
                  {strengths?.map((s, j) => (
                    <div key={j} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                      <span style={{ color: '#4be277', fontWeight: 700, flexShrink: 0 }}>•</span>
                      <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                        color: '#bccbb9', margin: 0 }}>{s}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Recommendation */}
            <div style={{ padding: '20px 24px', borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(75,226,119,0.08), rgba(34,197,94,0.04))',
              border: '1px solid rgba(75,226,119,0.15)' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span className="material-symbols-outlined" style={{ color: '#4be277',
                  fontSize: '20px', flexShrink: 0, fontVariationSettings: "'FILL' 1" }}>
                  recommend
                </span>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                  lineHeight: 1.65, color: '#bccbb9', margin: 0 }}>
                  {comparison.recommendation}
                </p>
              </div>
            </div>

            {/* Compare again */}
            <button onClick={() => { setPhase('input'); setProductA(null); setProductB(null); setComparison(null) }}
              style={{ width: '100%', padding: '16px', borderRadius: '9999px',
                fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '16px',
                background: 'linear-gradient(135deg,#4be277,#22c55e)', color: '#003915',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <span className="material-symbols-outlined">refresh</span>
              Compare Different Products
            </button>
          </div>
        )}
      </div>
    </main>
  )
}