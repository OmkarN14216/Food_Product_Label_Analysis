export default function ProgressBar({ steps = [], completed = [], activeStep = null }) {
  if (!steps.length) return null

  return (
    <div style={{ position: 'relative', paddingLeft: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Vertical line */}
      <div style={{
        position: 'absolute', left: '11px', top: '8px', bottom: '8px',
        width: '2px', backgroundColor: '#232c2a',
      }} />

      {steps.map(step => {
        const isDone   = completed.includes(step.key)
        const isActive = activeStep === step.key && !isDone

        return (
          <div key={step.key} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Dot */}
            <div style={{
              position: 'absolute', left: '-32px',
              width: '24px', height: '24px', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: isDone ? '#4be277' : isActive ? '#151d1c' : '#232c2a',
              border: isActive ? '2px solid #4be277' : 'none',
              boxShadow: isDone ? '0 0 12px rgba(75,226,119,0.5)' : 'none',
              transition: 'all 0.3s ease',
            }}>
              {isDone && (
                <span className="material-symbols-outlined"
                  style={{ fontSize: '14px', color: '#003915', fontVariationSettings: "'FILL' 1" }}>
                  check
                </span>
              )}
              {isActive && (
                <div style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  backgroundColor: '#4be277', animation: 'pulse 1.5s ease-in-out infinite',
                }} />
              )}
            </div>

            {/* Label */}
            <p style={{
              fontFamily: 'Epilogue, sans-serif',
              fontWeight: 600,
              fontSize: '15px',
              color: isDone ? '#dce4e2' : isActive ? '#4be277' : '#869585',
              transition: 'color 0.3s ease',
            }}>
              {step.label}
            </p>

            {isActive && (
              <span style={{
                fontFamily: 'Manrope, sans-serif', fontSize: '11px', fontWeight: 700,
                letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4be277',
                animation: 'pulse 1.5s ease-in-out infinite',
              }}>
                Running…
              </span>
            )}
          </div>
        )
      })}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}