/**
 * Harmful additives database.
 * Used in the scoring service for fast local flagging
 * before the AI does its deeper analysis.
 *
 * severity: 'avoid' | 'caution'
 * reason: plain English explanation shown to users
 */
export const HARMFUL_ADDITIVES = {
  // Artificial colours — linked to hyperactivity in children
  'E102': { name: 'Tartrazine',         severity: 'avoid',   reason: 'Artificial yellow dye, linked to hyperactivity. Banned in some countries.' },
  'E104': { name: 'Quinoline Yellow',   severity: 'caution', reason: 'Synthetic dye, restricted in USA and Australia.' },
  'E110': { name: 'Sunset Yellow FCF',  severity: 'avoid',   reason: 'Artificial orange dye, linked to hyperactivity in children.' },
  'E122': { name: 'Carmoisine',         severity: 'caution', reason: 'Synthetic red dye, banned in several countries.' },
  'E124': { name: 'Ponceau 4R',         severity: 'avoid',   reason: 'Red food dye, banned in USA and Norway.' },
  'E129': { name: 'Allura Red AC',      severity: 'caution', reason: 'Artificial red dye, linked to hyperactivity.' },
  'E133': { name: 'Brilliant Blue FCF', severity: 'caution', reason: 'Synthetic blue dye, limited approval in some countries.' },

  // Preservatives
  'E210': { name: 'Benzoic acid',       severity: 'caution', reason: 'Preservative that can form benzene (a carcinogen) when combined with vitamin C.' },
  'E211': { name: 'Sodium benzoate',    severity: 'avoid',   reason: 'Can form carcinogenic benzene with ascorbic acid. Linked to hyperactivity.' },
  'E212': { name: 'Potassium benzoate', severity: 'caution', reason: 'Same concerns as sodium benzoate.' },
  'E220': { name: 'Sulphur dioxide',    severity: 'caution', reason: 'Preservative that can trigger asthma in sensitive individuals.' },
  'E249': { name: 'Potassium nitrite',  severity: 'avoid',   reason: 'Used in cured meats, can form carcinogenic nitrosamines.' },
  'E250': { name: 'Sodium nitrite',     severity: 'avoid',   reason: 'Common in processed meats. Classified as Group 2A probable carcinogen by WHO.' },
  'E251': { name: 'Sodium nitrate',     severity: 'avoid',   reason: 'Converts to nitrite in the body. Same cancer risk concerns.' },
  'E252': { name: 'Potassium nitrate',  severity: 'avoid',   reason: 'Curing salt with carcinogenic conversion risk.' },

  // Antioxidants / stabilisers
  'E319': { name: 'TBHQ',              severity: 'avoid',   reason: 'Petroleum-derived preservative. Banned in Japan. May affect immune response.' },
  'E320': { name: 'BHA',               severity: 'avoid',   reason: 'Butylated hydroxyanisole — possible carcinogen, listed as such in California.' },
  'E321': { name: 'BHT',               severity: 'caution', reason: 'Butylated hydroxytoluene — under review for carcinogenicity.' },

  // Sweeteners
  'E951': { name: 'Aspartame',         severity: 'caution', reason: 'Artificial sweetener classified as possibly carcinogenic (Group 2B) by IARC in 2023.' },
  'E950': { name: 'Acesulfame K',      severity: 'caution', reason: 'Artificial sweetener with limited long-term safety data.' },
  'E954': { name: 'Saccharin',         severity: 'caution', reason: 'Oldest artificial sweetener, previously linked to cancer in animal studies.' },
  'E955': { name: 'Sucralose',         severity: 'caution', reason: 'May alter gut microbiome. Recent studies suggest possible DNA damage at high doses.' },

  // Emulsifiers / thickeners
  'E407': { name: 'Carrageenan',       severity: 'caution', reason: 'Extracted from seaweed but linked to gut inflammation in animal studies.' },
  'E433': { name: 'Polysorbate 80',    severity: 'caution', reason: 'Emulsifier linked to disruption of gut microbiome in animal studies.' },
  'E466': { name: 'Carboxymethylcellulose', severity: 'caution', reason: 'Emulsifier that may disrupt gut bacteria and promote inflammation.' },

  // Flavour enhancers
  'E621': { name: 'MSG',               severity: 'caution', reason: 'Monosodium glutamate — generally recognised as safe but causes sensitivity in some people.' },
  'E627': { name: 'Disodium guanylate', severity: 'caution', reason: 'Flavour enhancer, avoid if sensitive to purines or have gout.' },
  'E631': { name: 'Disodium inosinate', severity: 'caution', reason: 'Flavour enhancer, avoid if sensitive to purines or have gout.' },

  // Common non-E names
  'tbhq':                 { name: 'TBHQ',               severity: 'avoid',   reason: 'Petroleum-derived preservative. Banned in Japan.' },
  'bha':                  { name: 'BHA',                severity: 'avoid',   reason: 'Possible carcinogen, listed in California Prop 65.' },
  'bht':                  { name: 'BHT',                severity: 'caution', reason: 'Under review for carcinogenicity.' },
  'sodium nitrite':       { name: 'Sodium nitrite',     severity: 'avoid',   reason: 'WHO Group 2A probable carcinogen when processed.' },
  'sodium benzoate':      { name: 'Sodium benzoate',    severity: 'avoid',   reason: 'Can form carcinogenic benzene with vitamin C.' },
  'potassium bromate':    { name: 'Potassium bromate',  severity: 'avoid',   reason: 'Banned in EU, Canada, Brazil. Probable carcinogen. Still legal in USA.' },
  'aspartame':            { name: 'Aspartame',          severity: 'caution', reason: 'IARC classified as possibly carcinogenic (Group 2B) in 2023.' },
  'carrageenan':          { name: 'Carrageenan',        severity: 'caution', reason: 'Linked to gut inflammation in animal studies.' },
  'high fructose corn syrup': { name: 'HFCS',          severity: 'avoid',   reason: 'Strongly linked to obesity, fatty liver disease, and insulin resistance.' },
  'partially hydrogenated': { name: 'Trans fats',       severity: 'avoid',   reason: 'Trans fats raise LDL cholesterol. Banned in many countries, still appear in some products.' },
  'artificial flavour':   { name: 'Artificial flavours', severity: 'caution', reason: 'Catch-all term that can hide hundreds of undisclosed chemicals.' },
  'artificial color':     { name: 'Artificial colours', severity: 'caution', reason: 'Synthetic dyes with varying safety profiles — some linked to hyperactivity.' },
  'red 40':               { name: 'Red 40 (Allura Red)', severity: 'caution', reason: 'Synthetic dye linked to hyperactivity in children.' },
  'yellow 5':             { name: 'Yellow 5 (Tartrazine)', severity: 'avoid', reason: 'Artificial dye, banned in Austria and Norway.' },
  'yellow 6':             { name: 'Yellow 6 (Sunset Yellow)', severity: 'avoid', reason: 'Linked to hyperactivity, restricted in several countries.' },
  'blue 1':               { name: 'Blue 1 (Brilliant Blue)', severity: 'caution', reason: 'Synthetic dye with limited safety data.' },
  'blue 2':               { name: 'Blue 2 (Indigo Carmine)', severity: 'caution', reason: 'Synthetic dye, not permitted in some countries.' },
}

/**
 * Check a single ingredient string against the harmful additives list.
 * Returns the match object or null.
 */
export function checkIngredient(ingredient) {
  if (!ingredient) return null
  const lower = ingredient.toLowerCase().trim()

  // Direct E-number match (e.g. "E211" or "e211")
  const eMatch = lower.match(/e\d{3,4}/i)
  if (eMatch) {
    const key = eMatch[0].toUpperCase()
    if (HARMFUL_ADDITIVES[key]) return HARMFUL_ADDITIVES[key]
  }

  // Substring match for common names
  for (const [key, val] of Object.entries(HARMFUL_ADDITIVES)) {
    if (!key.startsWith('E') && lower.includes(key)) return val
  }

  return null
}

/**
 * Run the full ingredients list through the harmful additives table.
 * Returns an array of flagged items with name, severity, and reason.
 */
export function flagHarmfulIngredients(ingredients = []) {
  const flags = []
  const seen = new Set()

  for (const ingredient of ingredients) {
    const match = checkIngredient(ingredient)
    if (match && !seen.has(match.name)) {
      seen.add(match.name)
      flags.push({ ingredient, ...match })
    }
  }

  return flags
}