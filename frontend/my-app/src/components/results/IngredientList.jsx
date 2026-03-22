import { SafetyBadge } from '../ui/Badge.jsx'

function safetyBorderColor(level) {
  const s = level?.toLowerCase()
  if (s === 'safe')    return '#4be277'
  if (s === 'caution') return '#f5a623'
  if (s === 'avoid')   return '#e05252'
  return '#3d4a3d'
}

export default function IngredientList({ ingredientAnalysis = [] }) {
  if (!ingredientAnalysis.length) return null

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold uppercase tracking-widest"
          style={{ fontFamily: 'Syne, sans-serif', color: '#dce4e2' }}>
          Ingredient Analysis
        </h2>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: '#192120', color: '#869585', fontFamily: 'Manrope, sans-serif' }}>
          {ingredientAnalysis.length} ingredients
        </span>
      </div>

      <div className="space-y-3">
        {ingredientAnalysis.map((item, i) => (
          <div key={i}
            className="p-5 rounded-xl border-l-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{ backgroundColor: '#151d1c', borderColor: safetyBorderColor(item.safetyLevel) }}>
            <div className="flex-1">
              <h4 className="font-bold"
                style={{ color: '#dce4e2', fontFamily: 'Epilogue, sans-serif' }}>
                {item.name}
              </h4>
              {item.role && (
                <p className="text-xs uppercase tracking-wider mt-0.5"
                  style={{ fontFamily: 'Manrope, sans-serif', color: '#869585' }}>
                  {item.role}
                </p>
              )}
              {item.explanation && (
                <p className="text-sm mt-2"
                  style={{ fontFamily: 'Manrope, sans-serif', color: '#bccbb9' }}>
                  {item.explanation}
                </p>
              )}
            </div>
            <SafetyBadge level={item.safetyLevel} />
          </div>
        ))}
      </div>
    </section>
  )
}