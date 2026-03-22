/**
 * Format a nutrient value with unit for display.
 */
export function formatNutrient(value, nutrient) {
  if (value == null) return '—'
  const units = {
    calories: 'kcal',
    energy:   'kcal',
    sodium:   'mg',
    calcium:  'mg',
    iron:     'mg',
  }
  const unit = units[nutrient?.toLowerCase()] ?? 'g'
  return `${value}${unit}`
}

/**
 * Truncate a string to maxLength with ellipsis.
 */
export function truncate(str, maxLength = 30) {
  if (!str) return ''
  return str.length > maxLength ? str.slice(0, maxLength) + '…' : str
}

/**
 * Capitalise the first letter of a string.
 */
export function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Convert a score 0-100 to a grade letter.
 */
export function scoreToGrade(score) {
  if (score >= 80) return 'A'
  if (score >= 60) return 'B'
  if (score >= 40) return 'C'
  if (score >= 20) return 'D'
  return 'E'
}