const FIELDS = [
  { key: 'diabetic',          label: 'Diabetic',           desc: 'Weights sugar scoring heavily' },
  { key: 'hypertensive',      label: 'Hypertensive',       desc: 'Weights salt/sodium heavily' },
  { key: 'celiac',            label: 'Celiac Disease',     desc: 'Flags any gluten ingredients' },
  { key: 'lactoseIntolerant', label: 'Lactose Intolerant', desc: 'Flags dairy and lactose' },
  { key: 'vegan',             label: 'Vegan',              desc: 'Flags all animal products' },
  { key: 'pregnant',          label: 'Pregnant',           desc: 'Flags alcohol, high mercury' },
]

// Toggle receives a key and calls onChange(key) — ScanPage handles the flip
export default function ProfileForm({ profile = {}, onChange }) {
  return (
    <div style={{ padding: '32px', borderRadius: '16px', position: 'relative', overflow: 'hidden', backgroundColor: '#151d1c' }}>

      {/* Green left accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, width: '4px', height: '100%',
        borderRadius: '16px 0 0 16px', backgroundColor: 'rgba(75,226,119,0.5)',
      }} />

      <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '22px', color: '#dce4e2', marginBottom: '6px' }}>
        Personalize your analysis
        <span style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 400, fontSize: '12px',
          letterSpacing: '0.1em', textTransform: 'uppercase', color: '#869585', marginLeft: '12px' }}>
          optional
        </span>
      </h2>
      <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '13px', color: '#6b8070', marginBottom: '28px' }}>
        Adjusts how the AI scores risks for your personal health needs.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '4px 48px' }}>
        {FIELDS.map(({ key, label, desc }) => (
          <div key={key}
            onClick={() => onChange?.(key)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', cursor: 'pointer',
              borderBottom: '1px solid rgba(61,68,61,0.2)',
            }}>
            <div>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 500, fontSize: '15px', color: '#bccbb9', margin: 0 }}>
                {label}
              </p>
              <p style={{ fontFamily: 'Manrope, sans-serif', fontSize: '11px', color: '#6b8070', margin: '2px 0 0' }}>
                {desc}
              </p>
            </div>
            <Toggle on={!!profile[key]} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Toggle({ on }) {
  return (
    <div style={{
      width: '48px', height: '26px', borderRadius: '9999px', padding: '3px',
      flexShrink: 0, marginLeft: '16px', cursor: 'pointer',
      backgroundColor: on ? '#175428' : '#2e3635',
      boxShadow: on ? '0 0 12px rgba(75,226,119,0.3)' : 'none',
      transition: 'all 0.2s ease',
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{
        width: '20px', height: '20px', borderRadius: '50%',
        backgroundColor: on ? '#4be277' : '#869585',
        transform: on ? 'translateX(22px)' : 'translateX(0)',
        transition: 'all 0.2s ease',
      }} />
    </div>
  )
}