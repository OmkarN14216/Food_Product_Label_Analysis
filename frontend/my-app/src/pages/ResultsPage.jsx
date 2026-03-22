import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ResultsChat from '../components/results/ResultsChat.jsx'
import LabelLies from '../components/results/LabelLies.jsx'

function gradeColor(grade) {
  return { A: '#4be277', B: '#6fcf97', C: '#f5a623', D: '#eb7134', E: '#e05252' }[grade] ?? '#869585'
}
function gradeBackground(grade) {
  return { A: '#1a3d24', B: '#1c3320', C: '#3a2e0a', D: '#3a1a0a', E: '#3a0a0a' }[grade] ?? '#192120'
}
function safetyStyle(level) {
  const s = level?.toLowerCase()
  if (s === 'safe')    return { border: '#4be277', badge: { bg: 'rgba(75,226,119,0.1)',  text: '#4be277',  border: 'rgba(75,226,119,0.2)' } }
  if (s === 'caution') return { border: '#f5a623', badge: { bg: 'rgba(245,166,35,0.1)',  text: '#f5a623',  border: 'rgba(245,166,35,0.2)' } }
  if (s === 'avoid')   return { border: '#e05252', badge: { bg: 'rgba(224,82,82,0.1)',   text: '#e05252',  border: 'rgba(224,82,82,0.2)' } }
  return { border: '#869585', badge: { bg: 'rgba(134,149,133,0.1)', text: '#869585', border: 'rgba(134,149,133,0.2)' } }
}
function nutrientBorderColor(nutrient, level) {
  const inverted = ['fiber', 'protein'].includes(nutrient?.toLowerCase())
  const l = level?.toLowerCase()
  if (!l) return '#869585'
  if (l === 'high')     return inverted ? '#4be277' : '#e05252'
  if (l === 'moderate') return '#f5a623'
  if (l === 'low')      return inverted ? '#e05252' : '#4be277'
  return '#869585'
}
function processingStyle(level) {
  if (level === 1) return { bg: 'rgba(75,226,119,0.15)',  text: '#4be277', label: 'Unprocessed' }
  if (level === 2) return { bg: 'rgba(111,207,151,0.15)', text: '#6fcf97', label: 'Minimally processed' }
  if (level === 3) return { bg: 'rgba(245,166,35,0.15)',  text: '#f5a623', label: 'Processed' }
  if (level === 4) return { bg: 'rgba(224,82,82,0.15)',   text: '#e05252', label: 'Ultra-processed' }
  return { bg: 'rgba(134,149,133,0.15)', text: '#869585', label: 'Unknown processing' }
}

const NUTRITION_FIELDS = [
  { key: 'sugar',        label: 'Sugar' },
  { key: 'salt',         label: 'Salt' },
  { key: 'fat',          label: 'Total Fat' },
  { key: 'saturatedFat', label: 'Saturated Fat' },
  { key: 'fiber',        label: 'Fiber' },
  { key: 'protein',      label: 'Protein' },
]

export default function ResultsPage() {
  const { state } = useLocation()
  const navigate  = useNavigate()
  const [activeTab, setActiveTab] = useState('analysis') // analysis | labellies

  if (!state?.analysis) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 gap-6"
        style={{ backgroundColor: '#0d1514' }}>
        <span className="material-symbols-outlined text-6xl" style={{ color: '#869585' }}>lab_profile</span>
        <p className="text-lg text-center" style={{ color: '#bccbb9', fontFamily: 'Manrope, sans-serif' }}>
          No results found. Scan a label first.
        </p>
        <button onClick={() => navigate('/scan')}
          className="px-8 py-3 rounded-full font-bold transition-transform hover:scale-95"
          style={{ background: 'linear-gradient(135deg, #4be277, #22c55e)', color: '#003915', fontFamily: 'Manrope, sans-serif' }}>
          Go to Scanner
        </button>
      </main>
    )
  }

  const { labelData, analysis } = state
  const grade     = analysis.grade ?? 'C'
  const score     = analysis.overallScore ?? 0
  const procStyle = processingStyle(analysis.processingLevel)
  const color     = gradeColor(grade)
  const bgColor   = gradeBackground(grade)
  const nutrition = analysis.nutritionAssessment ?? {}
  const n100g     = labelData?.nutritionPer100g ?? {}

  return (
    <main className="min-h-screen pt-28 pb-20 px-6"
      style={{
        backgroundColor: '#0d1514',
        backgroundImage: 'radial-gradient(circle, rgba(61,74,61,0.2) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}>
      <div className="max-w-[720px] mx-auto space-y-12">

        {/* Back */}
        <button onClick={() => navigate('/scan')}
          className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold transition-opacity hover:opacity-70"
          style={{ fontFamily: 'Manrope, sans-serif', color: '#4be277' }}>
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Scan
        </button>

        {/* Tab bar */}
        <div style={{ display: 'flex', gap: '4px', padding: '4px',
          backgroundColor: '#151d1c', borderRadius: '9999px', width: 'fit-content' }}>
          {[
            { key: 'analysis',  label: 'Analysis',         icon: 'lab_profile'  },
            { key: 'labellies', label: 'Label Lies Detector', icon: 'policy' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 20px', borderRadius: '9999px', border: 'none', cursor: 'pointer',
                fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '13px',
                transition: 'all 0.15s ease',
                background: activeTab === tab.key ? 'linear-gradient(135deg,#4be277,#22c55e)' : 'transparent',
                color: activeTab === tab.key ? '#003915' : '#9ca3af',
              }}>
              <span className="material-symbols-outlined"
                style={{ fontSize: '16px', fontVariationSettings: "'FILL' 1" }}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Analysis tab content */}
        {activeTab === 'analysis' && (<>

        {/* Score card */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Grade circle */}
            <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
              <div className="absolute inset-0 rounded-full border-4" style={{ borderColor: '#232c2a' }} />
              <div className="absolute inset-0 rounded-full border-4 border-t-transparent -rotate-45" style={{ borderColor: color }} />
              <div className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
                style={{ backgroundColor: bgColor, boxShadow: `0 0 48px ${color}26` }}>
                <span className="font-extrabold text-6xl leading-none"
                  style={{ fontFamily: 'Syne, sans-serif', color }}>{grade}</span>
                <span className="text-xs uppercase tracking-widest mt-1"
                  style={{ fontFamily: 'Manrope, sans-serif', color: `${color}99` }}>Grade</span>
              </div>
            </div>

            {/* Meta */}
            <div className="flex-grow text-center md:text-left space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest font-bold"
                  style={{ fontFamily: 'Manrope, sans-serif', color: `${color}cc` }}>Product Analysis</span>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-1"
                  style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>
                  {labelData?.productName ?? 'Unknown Product'}
                </h1>
                {labelData?.brand && (
                  <p className="text-lg font-medium mt-1"
                    style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>{labelData.brand}</p>
                )}
              </div>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
                <div className="px-4 py-1.5 rounded-full border"
                  style={{ backgroundColor: '#232c2a', borderColor: 'rgba(61,68,61,0.3)' }}>
                  <span className="text-sm" style={{ fontFamily: 'Manrope, sans-serif', color: '#dce4e2' }}>
                    Score: <span className="font-bold" style={{ color }}>{score} / 100</span>
                  </span>
                </div>
                <div className="px-4 py-1.5 rounded-full flex items-center gap-2"
                  style={{ backgroundColor: procStyle.bg }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: procStyle.text }} />
                  <span className="text-xs uppercase font-bold tracking-wider"
                    style={{ fontFamily: 'Manrope, sans-serif', color: procStyle.text }}>
                    {analysis.processingLabel ?? procStyle.label}
                  </span>
                </div>
              </div>
              {analysis.summary && (
                <p className="leading-relaxed italic border-l-2 pl-4 py-1"
                  style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9', borderColor: `${color}33` }}>
                  "{analysis.summary}"
                </p>
              )}
              {analysis.personalizedNotes && (
                <div className="px-4 py-3 rounded-xl border"
                  style={{ backgroundColor: 'rgba(75,226,119,0.05)', borderColor: 'rgba(75,226,119,0.15)' }}>
                  <p className="text-sm" style={{ fontFamily: 'Manrope, sans-serif', color: '#96d59d' }}>
                    <span className="font-bold">For your profile: </span>{analysis.personalizedNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Red flags */}
        {analysis.redFlags?.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: '#ffb4ab', boxShadow: '0 0 10px #ffb4ab' }} />
              <h2 className="text-xl font-bold uppercase tracking-widest"
                style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>Red Flags</h2>
            </div>
            <div className="grid gap-4">
              {analysis.redFlags.map((flag, i) => (
                <div key={i} className="p-5 rounded-xl border transition-all duration-200"
                  style={{ backgroundColor: '#151d1c', borderColor: 'rgba(255,180,171,0.2)' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,180,171,0.4)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,180,171,0.2)'}>
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-bold text-lg" style={{ color: '#dce4e2', fontFamily: 'Epilogue, sans-serif' }}>{flag}</h3>
                    <span className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border shrink-0"
                      style={{ backgroundColor: 'rgba(224,82,82,0.1)', color: '#e05252', borderColor: 'rgba(224,82,82,0.2)' }}>
                      Red Flag
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Nutrition breakdown */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold uppercase tracking-widest"
            style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>Nutrition Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {NUTRITION_FIELDS.map(({ key, label }) => {
              const level    = nutrition[key]
              const rawValue = n100g[key]
              const bClr     = nutrientBorderColor(key, level)
              return (
                <div key={key} className="p-4 rounded-xl border-l-4"
                  style={{ backgroundColor: '#192120', borderColor: bClr }}>
                  <span className="block text-xs uppercase tracking-widest mb-1"
                    style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>{label}</span>
                  <span className="text-xl font-bold block"
                    style={{ fontFamily: 'Epilogue, sans-serif', color: '#dce4e2' }}>
                    {rawValue != null ? `${rawValue}g` : '—'}
                  </span>
                  {level && (
                    <span className="text-xs font-bold uppercase tracking-wider mt-1 block"
                      style={{ color: bClr }}>{level}</span>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Positives + Concerns */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2"
              style={{ fontFamily: 'Syne, sans-serif', color: '#4be277' }}>
              <span className="material-symbols-outlined text-lg">check_circle</span>Positives
            </h2>
            <ul className="space-y-3">
              {analysis.positives?.length > 0
                ? analysis.positives.map((p, i) => (
                    <li key={i} className="text-sm flex gap-3"
                      style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                      <span className="font-bold shrink-0" style={{ color: '#4be277' }}>•</span>{p}
                    </li>
                  ))
                : <li className="text-sm" style={{ color: '#869585', fontFamily: 'Manrope, sans-serif' }}>No positives identified.</li>
              }
            </ul>
          </div>
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2"
              style={{ fontFamily: 'Syne, sans-serif', color: '#ff8b7c' }}>
              <span className="material-symbols-outlined text-lg">warning</span>Concerns
            </h2>
            <ul className="space-y-3">
              {analysis.concerns?.length > 0
                ? analysis.concerns.map((c, i) => (
                    <li key={i} className="text-sm flex gap-3"
                      style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                      <span className="font-bold shrink-0" style={{ color: '#ff8b7c' }}>•</span>{c}
                    </li>
                  ))
                : <li className="text-sm" style={{ color: '#869585', fontFamily: 'Manrope, sans-serif' }}>No concerns identified.</li>
              }
            </ul>
          </div>
        </section>

        {/* Ingredient analysis */}
        {analysis.ingredientAnalysis?.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-widest"
              style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>Ingredient Analysis</h2>
            <div className="space-y-4">
              {analysis.ingredientAnalysis.map((item, i) => {
                const s = safetyStyle(item.safetyLevel)
                return (
                  <div key={i} className="p-5 rounded-xl border-l-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    style={{ backgroundColor: '#151d1c', borderColor: s.border }}>
                    <div className="flex-1">
                      <h4 className="font-bold" style={{ color: '#dce4e2', fontFamily: 'Epilogue, sans-serif' }}>{item.name}</h4>
                      {item.role && (
                        <p className="text-xs uppercase tracking-wider mt-0.5"
                          style={{ fontFamily: 'Manrope, sans-serif', color: '#869585' }}>{item.role}</p>
                      )}
                      {item.explanation && (
                        <p className="text-sm mt-2"
                          style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>{item.explanation}</p>
                      )}
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border w-fit shrink-0"
                      style={{ backgroundColor: s.badge.bg, color: s.badge.text, borderColor: s.badge.border }}>
                      {item.safetyLevel ?? 'Unknown'}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Allergens */}
        {labelData?.allergens?.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-widest"
              style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>Allergens</h2>
            <div className="flex flex-wrap gap-2">
              {labelData.allergens.map((a, i) => (
                <span key={i} className="px-3 py-1 rounded-full text-sm font-bold border"
                  style={{ fontFamily: 'Manrope, sans-serif', backgroundColor: 'rgba(255,180,171,0.1)', color: '#ffb4ab', borderColor: 'rgba(255,180,171,0.2)' }}>
                  {a}
                </span>
              ))}
            </div>
          </section>
        )}

        </>)}

        {/* Label Lies tab */}
        {activeTab === 'labellies' && (
          <LabelLies labelLies={analysis.labelLies} hasFrontImage={!!labelData?.hasFrontImage} />
        )}

        {/* Chat with AI — only on analysis tab */}
        {activeTab === 'analysis' && (
          <ResultsChat labelData={labelData} analysis={analysis} />
        )}

        {/* Compare button */}
        <button
          onClick={() => navigate('/compare', { state: { productA: { labelData, analysis } } })}
          style={{
            width: '100%', padding: '16px', borderRadius: '9999px', border: 'none',
            cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontWeight: 700,
            fontSize: '16px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '10px', transition: 'all 0.2s',
            background: 'transparent',
            border: '2px solid rgba(75,226,119,0.3)', color: '#4be277',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(75,226,119,0.06)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
          <span className="material-symbols-outlined">compare_arrows</span>
          Compare with another product
        </button>

        {/* Scan again */}
        <button onClick={() => navigate('/scan')}
          className="w-full py-5 rounded-full font-bold text-lg flex items-center justify-center gap-3 transition-transform duration-200 hover:scale-[0.99]"
          style={{
            fontFamily: 'Manrope, sans-serif',
            background: 'linear-gradient(135deg, #4be277, #22c55e)',
            color: '#003915',
            boxShadow: '0 24px 48px rgba(75,226,119,0.15)',
          }}>
          <span className="material-symbols-outlined">qr_code_scanner</span>
          Scan Another Label
        </button>

        {/* Footer */}
        <footer className="border-t pt-10" style={{ borderColor: 'rgba(46,54,53,0.15)' }}>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif', color: '#22c55e' }}>LabelWise</div>
            <div className="flex gap-6">
              {['Privacy Policy', 'Terms of Service', 'Contact'].map(link => (
                <a key={link} href="#" className="text-xs uppercase tracking-widest transition-colors"
                  style={{ fontFamily: 'Manrope, sans-serif', color: '#6b7280' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#4be277'}
                  onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>{link}</a>
              ))}
            </div>
            <p className="text-sm opacity-80" style={{ color: '#6b7280', fontFamily: 'Manrope, sans-serif' }}>© 2025 LabelWise</p>
          </div>
        </footer>

      </div>
    </main>
  )
}