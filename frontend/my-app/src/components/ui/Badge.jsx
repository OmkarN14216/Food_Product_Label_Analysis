export function GradeBadge({ grade }) {
  const colors = {
    A: { bg: '#1a3d24', text: '#4be277', border: '#2a5e38' },
    B: { bg: '#1c3320', text: '#6fcf97', border: '#2d5235' },
    C: { bg: '#3a2e0a', text: '#f5a623', border: '#5a4510' },
    D: { bg: '#3a1a0a', text: '#eb7134', border: '#5a2c10' },
    E: { bg: '#3a0a0a', text: '#e05252', border: '#5a1a1a' },
  }
  const c = colors[grade] ?? { bg: '#192120', text: '#869585', border: '#2e3635' }
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border"
      style={{ fontFamily: 'Manrope, sans-serif', backgroundColor: c.bg, color: c.text, borderColor: c.border }}>
      {grade}
    </span>
  )
}

export function SafetyBadge({ level }) {
  const s = level?.toLowerCase()
  const styles = {
    safe:    { bg: 'rgba(75,226,119,0.1)',  text: '#4be277', border: 'rgba(75,226,119,0.25)' },
    caution: { bg: 'rgba(245,166,35,0.1)',  text: '#f5a623', border: 'rgba(245,166,35,0.25)' },
    avoid:   { bg: 'rgba(224,82,82,0.1)',   text: '#e05252', border: 'rgba(224,82,82,0.25)' },
  }
  const c = styles[s] ?? { bg: 'rgba(134,149,133,0.1)', text: '#869585', border: 'rgba(134,149,133,0.25)' }
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border"
      style={{ fontFamily: 'Manrope, sans-serif', backgroundColor: c.bg, color: c.text, borderColor: c.border }}>
      {level ?? 'Unknown'}
    </span>
  )
}

export function ProcessingBadge({ level, label }) {
  const styles = {
    1: { bg: 'rgba(75,226,119,0.15)',  text: '#4be277', fallback: 'Unprocessed' },
    2: { bg: 'rgba(111,207,151,0.15)', text: '#6fcf97', fallback: 'Minimally processed' },
    3: { bg: 'rgba(245,166,35,0.15)',  text: '#f5a623', fallback: 'Processed' },
    4: { bg: 'rgba(224,82,82,0.15)',   text: '#e05252', fallback: 'Ultra-processed' },
  }
  const c = styles[level] ?? { bg: 'rgba(134,149,133,0.15)', text: '#869585', fallback: 'Unknown' }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
      style={{ fontFamily: 'Manrope, sans-serif', backgroundColor: c.bg, color: c.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.text }} />
      {label ?? c.fallback}
    </span>
  )
}