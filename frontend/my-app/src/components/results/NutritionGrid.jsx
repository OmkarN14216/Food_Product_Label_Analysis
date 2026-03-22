const FIELDS = [
  { key: 'sugar',        label: 'Sugar' },
  { key: 'salt',         label: 'Salt' },
  { key: 'fat',          label: 'Total Fat' },
  { key: 'saturatedFat', label: 'Saturated Fat' },
  { key: 'fiber',        label: 'Fiber' },
  { key: 'protein',      label: 'Protein' },
]

// For fiber and protein: high is GOOD — invert colors
function borderColor(key, level) {
  const inverted = ['fiber', 'protein'].includes(key)
  const l = level?.toLowerCase()
  if (!l) return '#3d4a3d'
  if (l === 'high')     return inverted ? '#4be277' : '#e05252'
  if (l === 'moderate') return '#f5a623'
  if (l === 'low')      return inverted ? '#e05252' : '#4be277'
  return '#3d4a3d'
}

export default function NutritionGrid({ nutritionAssessment = {}, nutritionPer100g = {} }) {
  return (
    <section className="space-y-6">
      <h2 className="text-xl font-bold uppercase tracking-widest"
        style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>
        Nutrition Breakdown
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {FIELDS.map(({ key, label }) => {
          const level    = nutritionAssessment[key]
          const rawValue = nutritionPer100g[key]
          const bClr     = borderColor(key, level)

          return (
            <div key={key} className="p-4 rounded-xl border-l-4"
              style={{ backgroundColor: '#192120', borderColor: bClr }}>
              <span className="block text-xs uppercase tracking-widest mb-1"
                style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                {label}
              </span>
              <span className="text-xl font-bold block"
                style={{ fontFamily: 'Epilogue, sans-serif', color: '#dce4e2' }}>
                {rawValue != null ? `${rawValue}g` : '—'}
              </span>
              {level && (
                <span className="text-xs font-bold uppercase tracking-wider mt-1 block"
                  style={{ color: bClr, fontFamily: 'Manrope, sans-serif' }}>
                  {level}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}