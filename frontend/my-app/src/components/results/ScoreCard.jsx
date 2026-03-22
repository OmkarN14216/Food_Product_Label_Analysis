import { GradeBadge, ProcessingBadge } from '../ui/Badge.jsx'

function gradeColor(grade) {
  return { A: '#4be277', B: '#6fcf97', C: '#f5a623', D: '#eb7134', E: '#e05252' }[grade] ?? '#869585'
}
function gradeBackground(grade) {
  return { A: '#1a3d24', B: '#1c3320', C: '#3a2e0a', D: '#3a1a0a', E: '#3a0a0a' }[grade] ?? '#192120'
}

export default function ScoreCard({ analysis, labelData }) {
  const grade  = analysis?.grade ?? 'C'
  const score  = analysis?.overallScore ?? 0
  const color  = gradeColor(grade)
  const bgColor = gradeBackground(grade)

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">

        {/* Grade circle */}
        <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
          <div className="absolute inset-0 rounded-full border-4" style={{ borderColor: '#232c2a' }} />
          <div className="absolute inset-0 rounded-full border-4 border-t-transparent -rotate-45"
            style={{ borderColor: color }} />
          <div className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
            style={{ backgroundColor: bgColor, boxShadow: `0 0 48px ${color}26` }}>
            <span className="font-extrabold text-6xl leading-none"
              style={{ fontFamily: 'Syne, sans-serif', color }}>{grade}</span>
            <span className="text-xs uppercase tracking-widest mt-1"
              style={{ fontFamily: 'Manrope, sans-serif', color: `${color}99` }}>Grade</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-grow text-center md:text-left space-y-4">
          <div>
            <span className="text-xs uppercase tracking-widest font-bold"
              style={{ fontFamily: 'Manrope, sans-serif', color: `${color}cc` }}>
              Product Analysis
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-1"
              style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>
              {labelData?.productName ?? 'Unknown Product'}
            </h1>
            {labelData?.brand && (
              <p className="text-lg font-medium mt-1"
                style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                {labelData.brand}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-center md:justify-start items-center gap-3">
            <div className="px-4 py-1.5 rounded-full border"
              style={{ backgroundColor: '#232c2a', borderColor: 'rgba(61,68,61,0.3)' }}>
              <span className="text-sm" style={{ fontFamily: 'Manrope, sans-serif', color: '#dce4e2' }}>
                Score: <span className="font-bold" style={{ color }}>{score} / 100</span>
              </span>
            </div>
            <ProcessingBadge level={analysis?.processingLevel} label={analysis?.processingLabel} />
          </div>

          {analysis?.summary && (
            <p className="leading-relaxed italic border-l-2 pl-4 py-1"
              style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9', borderColor: `${color}33` }}>
              "{analysis.summary}"
            </p>
          )}

          {analysis?.personalizedNotes && (
            <div className="px-4 py-3 rounded-xl border"
              style={{ backgroundColor: 'rgba(75,226,119,0.05)', borderColor: 'rgba(75,226,119,0.15)' }}>
              <p className="text-sm" style={{ fontFamily: 'Manrope, sans-serif', color: '#96d59d' }}>
                <span className="font-bold">For your profile: </span>
                {analysis.personalizedNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}