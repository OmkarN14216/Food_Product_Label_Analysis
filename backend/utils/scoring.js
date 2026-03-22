import { flagHarmfulIngredients } from './additives.js'

/**
 * Compute a local pre-score from nutrition facts and ingredient flags.
 * This runs instantly (no API call) and is used to:
 *   1. Give the user something while AI analysis is loading
 *   2. Sanity check the AI's final score
 *
 * Returns a score 0-100 and a grade A-E.
 */
export function computeLocalScore(labelData) {
  let score = 70 // start neutral
  const reasons = []

  const n = labelData.nutritionPer100g || {}

  // --- Sugar (per 100g) ---
  if (n.sugar != null) {
    if (n.sugar > 22.5)      { score -= 20; reasons.push('Very high sugar') }
    else if (n.sugar > 12.5) { score -= 10; reasons.push('High sugar') }
    else if (n.sugar < 5)    { score += 5;  reasons.push('Low sugar') }
  }

  // --- Salt (per 100g) ---
  if (n.salt != null) {
    if (n.salt > 1.5)        { score -= 15; reasons.push('Very high salt') }
    else if (n.salt > 0.6)   { score -= 8;  reasons.push('High salt') }
    else if (n.salt < 0.3)   { score += 4;  reasons.push('Low salt') }
  }

  // --- Saturated fat (per 100g) ---
  if (n.saturatedFat != null) {
    if (n.saturatedFat > 5)  { score -= 12; reasons.push('High saturated fat') }
    else if (n.saturatedFat > 1.5) { score -= 5; reasons.push('Moderate saturated fat') }
  }

  // --- Protein (per 100g) bonus ---
  if (n.protein != null) {
    if (n.protein > 20) { score += 8; reasons.push('High protein') }
    else if (n.protein > 10) { score += 4; }
  }

  // --- Fibre (per 100g) bonus ---
  if (n.fiber != null) {
    if (n.fiber > 6)    { score += 8; reasons.push('High fibre') }
    else if (n.fiber > 3) { score += 4; reasons.push('Good fibre') }
  }

  // --- Ingredient list length ---
  const ingredientCount = labelData.ingredients?.length || 0
  if (ingredientCount > 20)    { score -= 10; reasons.push('Very long ingredient list') }
  else if (ingredientCount > 10) { score -= 5; }
  else if (ingredientCount <= 5) { score += 5; reasons.push('Short, clean ingredient list') }

  // --- Harmful additives ---
  const flags = flagHarmfulIngredients(labelData.ingredients || [])
  for (const flag of flags) {
    if (flag.severity === 'avoid')   score -= 12
    if (flag.severity === 'caution') score -= 5
  }
  if (flags.length > 0) {
    reasons.push(`${flags.length} concerning additive(s) found`)
  }

  // --- NOVA processing level ---
  if (labelData.processingLevel === 4) { score -= 15; reasons.push('Ultra-processed food') }
  if (labelData.processingLevel === 3) { score -= 8; }
  if (labelData.processingLevel === 1) { score += 10; reasons.push('Minimally processed') }

  // Clamp to 0-100
  score = Math.max(0, Math.min(100, Math.round(score)))

  return {
    score,
    grade: scoreToGrade(score),
    flags,
    reasons,
  }
}

export function scoreToGrade(score) {
  if (score >= 80) return 'A'
  if (score >= 60) return 'B'
  if (score >= 40) return 'C'
  if (score >= 20) return 'D'
  return 'E'
}

/**
 * Assess a single nutrition value against WHO / NHS guidelines (per 100g).
 * Returns 'low' | 'moderate' | 'high'
 */
export function assessNutrient(nutrient, value) {
  if (value == null) return null

  const thresholds = {
    sugar:        { low: 5,    high: 12.5 },
    fat:          { low: 3,    high: 17.5 },
    saturatedFat: { low: 1.5,  high: 5    },
    salt:         { low: 0.3,  high: 1.5  },
    fiber:        { low: 3,    high: 6    },  // higher is better — inverted
    protein:      { low: 5,    high: 20   },  // higher is better — inverted
    calories:     { low: 100,  high: 400  },
    sodium:       { low: 120,  high: 600  },
  }

  const t = thresholds[nutrient]
  if (!t) return null

  // Fiber and protein: high = good, so labels are flipped for UX
  if (nutrient === 'fiber' || nutrient === 'protein') {
    if (value >= t.high) return 'high'
    if (value >= t.low)  return 'moderate'
    return 'low'
  }

  if (value <= t.low)  return 'low'
  if (value <= t.high) return 'moderate'
  return 'high'
}