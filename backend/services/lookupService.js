import axios from 'axios'

const OFF_BASE = 'https://world.openfoodfacts.org/api/v2/product'
const USDA_BASE = 'https://api.nal.usda.gov/fdc/v1'

/**
 * Look up a product by barcode from Open Food Facts (no API key needed).
 * Returns null if not found.
 */
export async function lookupByBarcode(barcode) {
  try {
    const res = await axios.get(`${OFF_BASE}/${barcode}.json`, {
      params: {
        fields: 'product_name,brands,ingredients_text,nutriments,allergens,labels,nova_group',
      },
      timeout: 10000,
    })

    if (res.data.status !== 1 || !res.data.product) return null

    const p = res.data.product
    const n = p.nutriments || {}

    return {
      source: 'openfoodfacts',
      barcode,
      productName: p.product_name || null,
      brand: p.brands || null,
      ingredients: parseIngredientString(p.ingredients_text),
      nutritionPer100g: {
        calories: n['energy-kcal_100g'] || null,
        protein: n['proteins_100g'] || null,
        carbohydrates: n['carbohydrates_100g'] || null,
        sugar: n['sugars_100g'] || null,
        fat: n['fat_100g'] || null,
        saturatedFat: n['saturated-fat_100g'] || null,
        fiber: n['fiber_100g'] || null,
        salt: n['salt_100g'] || null,
        sodium: n['sodium_100g'] || null,
      },
      allergens: p.allergens ? p.allergens.split(',').map(a => a.replace('en:', '').trim()) : [],
      claims: p.labels ? p.labels.split(',').map(l => l.trim()) : [],
      processingLevel: p.nova_group || null,
    }
  } catch (err) {
    console.warn('[OFF lookup failed]', err.message)
    return null
  }
}

/**
 * Search USDA FoodData Central by product name for nutrition data.
 * Free DEMO_KEY allows 30 req/hour.
 */
export async function searchUSDA(query) {
  try {
    const res = await axios.get(`${USDA_BASE}/foods/search`, {
      params: {
        query,
        api_key: process.env.USDA_API_KEY || 'DEMO_KEY',
        pageSize: 1,
        dataType: 'Branded,Survey (FNDDS)',
      },
      timeout: 10000,
    })

    const food = res.data.foods?.[0]
    if (!food) return null

    const nutrients = {}
    food.foodNutrients?.forEach(n => {
      const name = n.nutrientName?.toLowerCase()
      if (name?.includes('energy')) nutrients.calories = n.value
      if (name?.includes('protein')) nutrients.protein = n.value
      if (name?.includes('carbohydrate')) nutrients.carbohydrates = n.value
      if (name?.includes('sugars')) nutrients.sugar = n.value
      if (name?.includes('total lipid') || name === 'fat') nutrients.fat = n.value
      if (name?.includes('saturated')) nutrients.saturatedFat = n.value
      if (name?.includes('fiber')) nutrients.fiber = n.value
      if (name?.includes('sodium')) nutrients.sodium = n.value
    })

    return { source: 'usda', productName: food.description, nutritionPer100g: nutrients }
  } catch (err) {
    console.warn('[USDA lookup failed]', err.message)
    return null
  }
}

function parseIngredientString(text) {
  if (!text) return []
  // Remove nested brackets, split by comma
  return text
    .replace(/\([^)]*\)/g, '')
    .split(/,|;/)
    .map(i => i.trim())
    .filter(i => i.length > 1)
}