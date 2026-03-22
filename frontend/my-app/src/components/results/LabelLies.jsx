/**
 * LabelLies — displays the Label Lies detection results.
 *
 * Data now comes bundled inside analysis.labelLies (set by Gemini during main analysis
 * when a front image was provided). No separate API call needed.
 *
 * Props:
 *   labelLies   — analysis.labelLies object (may be null if no front image)
 *   hasFrontImage — boolean from labelData.hasFrontImage
 */

const VERDICT_STYLE = {
  honest:     { color: '#4be277', bg: 'rgba(75,226,119,0.1)',  border: 'rgba(75,226,119,0.25)',  icon: 'verified',  label: 'Honest'     },
  misleading: { color: '#f5a623', bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.25)',  icon: 'warning',   label: 'Misleading' },
  deceptive:  { color: '#e05252', bg: 'rgba(224,82,82,0.1)',   border: 'rgba(224,82,82,0.25)',   icon: 'gpp_bad',   label: 'Deceptive'  },
}

const CLAIM_STYLE = {
  true:         { color: '#4be277', bg: 'rgba(75,226,119,0.08)',  label: 'True'         },
  misleading:   { color: '#f5a623', bg: 'rgba(245,166,35,0.08)',  label: 'Misleading'   },
  false:        { color: '#e05252', bg: 'rgba(224,82,82,0.08)',   label: 'False'        },
  unverifiable: { color: '#869585', bg: 'rgba(134,149,133,0.08)', label: 'Unverifiable' },
}

const SEVERITY_DOT = { low: '#4be277', medium: '#f5a623', high: '#e05252' }

export default function LabelLies({ labelLies, hasFrontImage }) {

  // No front image — show an informational prompt
  if (!hasFrontImage) {
    return (
      <div style={{
        padding: '32px', borderRadius: '16px', textAlign: 'center',
        backgroundColor: '#151d1c', border: '1px solid rgba(61,68,61,0.3)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
      }}>
        <span className="material-symbols-outlined"
          style={{ fontSize: '48px', color: '#869585' }}>
          add_a_photo
        </span>
        <div>
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '18px',
            color: '#dce4e2', margin: '0 0 8px' }}>
            Front image needed
          </p>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
            color: '#bccbb9', lineHeight: 1.6, margin: 0, maxWidth: '400px' }}>
            To detect misleading claims, upload a photo of the <strong style={{ color: '#dce4e2' }}>
            front of the pack</strong> alongside the label. The AI will cross-check marketing claims
            against actual ingredients and nutrition.
          </p>
        </div>
        <div style={{ padding: '12px 20px', borderRadius: '12px',
          backgroundColor: 'rgba(75,226,119,0.06)', border: '1px solid rgba(75,226,119,0.15)',
          maxWidth: '400px' }}>
          <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
            color: '#4be277', margin: 0 }}>
            Go back to scan and upload both the front and back images to enable this feature.
          </p>
        </div>
      </div>
    )
  }

  // Front image was provided but no claims found
  if (!labelLies || !labelLies.claims?.length) {
    return (
      <div style={{ padding: '32px', borderRadius: '16px', textAlign: 'center',
        backgroundColor: 'rgba(75,226,119,0.05)', border: '1px solid rgba(75,226,119,0.15)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <span className="material-symbols-outlined"
          style={{ fontSize: '48px', color: '#4be277', fontVariationSettings: "'FILL' 1" }}>
          verified
        </span>
        <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '18px',
          color: '#dce4e2', margin: 0 }}>
          No claims to check
        </p>
        <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px', color: '#bccbb9', margin: 0 }}>
          No marketing claims were found on the front of this pack.
          {labelLies?.summary && ` ${labelLies.summary}`}
        </p>
      </div>
    )
  }

  const vs = VERDICT_STYLE[labelLies.overallVerdict] ?? VERDICT_STYLE.misleading

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Trust score + verdict banner */}
      <div style={{ padding: '24px', borderRadius: '16px',
        backgroundColor: vs.bg, border: `1px solid ${vs.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <span className="material-symbols-outlined"
              style={{ fontSize: '36px', color: vs.color,
                fontVariationSettings: "'FILL' 1", flexShrink: 0 }}>
              {vs.icon}
            </span>
            <div>
              <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700,
                fontSize: '20px', color: vs.color, margin: '0 0 6px' }}>
                Marketing is {vs.label}
              </p>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                color: '#bccbb9', margin: 0, lineHeight: 1.6, maxWidth: '420px' }}>
                {labelLies.summary}
              </p>
            </div>
          </div>

          {/* Trust score circle */}
          <div style={{ display: 'flex', flexDirection: 'column',
            alignItems: 'center', flexShrink: 0 }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '50%',
              backgroundColor: vs.bg, border: `3px solid ${vs.color}`,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800,
                fontSize: '24px', color: vs.color, lineHeight: 1 }}>
                {labelLies.trustScore}
              </span>
              <span style={{ fontFamily: 'Manrope, sans-serif', fontSize: '9px',
                color: vs.color, opacity: 0.8, textTransform: 'uppercase',
                letterSpacing: '0.05em' }}>
                Trust
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Claims breakdown */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '15px',
          color: '#dce4e2', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>
          Claims on the front of pack
        </h3>
        {labelLies.claims.map((claim, i) => {
          const cs  = CLAIM_STYLE[claim.verdict] ?? CLAIM_STYLE.unverifiable
          const dot = SEVERITY_DOT[claim.severity] ?? '#869585'
          return (
            <div key={i} style={{
              padding: '16px 20px', borderRadius: '14px',
              backgroundColor: '#151d1c',
              border: '1px solid rgba(61,68,61,0.3)',
              borderLeft: `4px solid ${cs.color}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start',
                justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                <p style={{ fontFamily: 'Epilogue, sans-serif', fontWeight: 700,
                  fontSize: '15px', color: '#dce4e2', margin: 0, flex: 1 }}>
                  "{claim.claim}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%',
                    backgroundColor: dot, boxShadow: `0 0 6px ${dot}88` }} />
                  <span style={{
                    padding: '3px 10px', borderRadius: '9999px',
                    fontFamily: 'Manrope, sans-serif', fontWeight: 700,
                    fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em',
                    backgroundColor: cs.bg, color: cs.color,
                  }}>
                    {cs.label}
                  </span>
                </div>
              </div>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px',
                lineHeight: 1.6, color: '#bccbb9', margin: 0 }}>
                {claim.explanation}
              </p>
            </div>
          )
        })}
      </section>

      {/* Red herring tactics */}
      {labelLies.redHerringTactics?.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '15px',
            color: '#dce4e2', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>
            Marketing tactics used
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {labelLies.redHerringTactics.map((tactic, i) => (
              <span key={i} style={{
                padding: '6px 14px', borderRadius: '9999px',
                fontFamily: 'Manrope, sans-serif', fontWeight: 600, fontSize: '13px',
                backgroundColor: 'rgba(245,166,35,0.08)', color: '#f5a623',
                border: '1px solid rgba(245,166,35,0.2)',
              }}>
                {tactic}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* What they don't tell you */}
      {labelLies.missingInfo?.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '15px',
            color: '#dce4e2', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>
            What they don't tell you
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {labelLies.missingInfo.map((info, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span className="material-symbols-outlined"
                  style={{ fontSize: '18px', color: '#869585',
                    flexShrink: 0, marginTop: '1px' }}>
                  visibility_off
                </span>
                <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '14px',
                  color: '#bccbb9', margin: 0, lineHeight: 1.5 }}>
                  {info}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}