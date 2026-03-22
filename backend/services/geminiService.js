import { GoogleGenerativeAI } from '@google/generative-ai'
import dotenv from 'dotenv'
dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' })

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACTION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extract data from the FRONT of a food pack.
 * Focused only on: brand, product name, marketing claims, certifications.
 * Does NOT try to read nutrition or ingredients (those are on the back).
 */
export async function extractFrontData(base64Image, mimeType = 'image/jpeg') {
  const prompt = `This is the FRONT of a food product packaging. Your only job is to extract the brand identity and marketing claims visible on the front.

Return ONLY valid JSON, no markdown, no explanation:
{
  "productName": "full product name as written on pack, or null",
  "brand": "brand/manufacturer name, or null",
  "claims": [
    "every marketing claim visible — e.g. High Protein, No Added Sugar, Natural, Organic, Gluten Free, Low Fat, Multigrain, Source of Fibre, Vegan, etc."
  ],
  "certifications": [
    "any certification logos or text — e.g. FSSAI Certified, Organic India, Vegan Society, Rainforest Alliance"
  ],
  "productType": "short description of what the product is — e.g. Rolled Oats, Protein Bar, Fruit Juice"
}

Rules:
- Extract EVERY claim you can see, even small print ones
- If the brand and product name are the same thing, put it in brand and make productName the variant/type
- Do NOT invent claims — only extract what is literally written or shown as a logo
- If you cannot confidently read something, set it to null or empty array`

  const result = await model.generateContent([
    { inlineData: { data: base64Image, mimeType } },
    prompt,
  ])

  const text    = result.response.text().trim()
  const cleaned = text.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    // Front extraction failing is non-fatal — return empty object
    console.warn('[extractFrontData] parse failed, returning empty')
    return { productName: null, brand: null, claims: [], certifications: [], productType: null }
  }
}

/**
 * Extract data from the BACK/SIDE label of a food product.
 * Focused on: ingredients, nutrition table, allergens, additives, serving size.
 */
export async function extractBackData(base64Image, mimeType = 'image/jpeg') {
  const prompt = `This is the BACK or SIDE label of a food product. Extract all nutritional and ingredient information.

Return ONLY valid JSON, no markdown, no explanation:
{
  "productName": "product name if visible on this side, or null",
  "brand": "brand name if visible on this side, or null",
  "ingredients": ["ingredient1", "ingredient2"],
  "nutritionPer100g": {
    "calories": number or null,
    "protein": number or null,
    "carbohydrates": number or null,
    "sugar": number or null,
    "fat": number or null,
    "saturatedFat": number or null,
    "fiber": number or null,
    "salt": number or null,
    "sodium": number or null
  },
  "allergens": ["allergen1"],
  "additives": ["E-number or chemical additive name"],
  "servingSize": "string e.g. 40g or null"
}

Rules:
- ingredients: list EVERY ingredient in order as written — do not skip any
- allergens: extract from Contains/May Contain sections OR bold/CAPS items in ingredients list
- additives: E100-E999 numbers, and chemical names like Sodium Benzoate, TBHQ, Carrageenan etc.
- nutritionPer100g: numbers ONLY — no units, no text
- If a value says trace or <0.1 use 0.05
- If you cannot read something clearly, omit it rather than guess`

  const result = await model.generateContent([
    { inlineData: { data: base64Image, mimeType } },
    prompt,
  ])

  const text    = result.response.text().trim()
  const cleaned = text.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    throw new Error('Could not read the label image. Try a clearer photo with better lighting.')
  }
}

/**
 * Main extraction function.
 *
 * - If BOTH front and back images provided: runs both extractions in parallel,
 *   merges results — front data takes priority for brand/name/claims,
 *   back data provides nutrition/ingredients.
 *
 * - If only ONE image provided: treated as the back/label image (legacy behaviour).
 *   Will still try to extract brand/name from it but may get null.
 */
export async function extractLabelData(backBase64, backMimeType, frontBase64 = null, frontMimeType = null) {
  if (frontBase64) {
    // Run both extractions in parallel for speed
    const [frontData, backData] = await Promise.all([
      extractFrontData(frontBase64, frontMimeType ?? 'image/jpeg'),
      extractBackData(backBase64, backMimeType),
    ])

    // Merge — front wins for identity fields, back wins for nutritional fields
    return {
      // Identity — front image is the authority
      productName:  frontData.productName ?? backData.productName ?? null,
      brand:        frontData.brand       ?? backData.brand       ?? null,
      productType:  frontData.productType ?? null,

      // Claims — ONLY from front image (this is what Label Lies checks)
      claims:         frontData.claims         ?? [],
      certifications: frontData.certifications ?? [],

      // Nutrition — ONLY from back label
      ingredients:      backData.ingredients      ?? [],
      nutritionPer100g: backData.nutritionPer100g ?? {},
      allergens:        backData.allergens        ?? [],
      additives:        backData.additives        ?? [],
      servingSize:      backData.servingSize      ?? null,

      // Flag that we have full data (used by controller to decide on Label Lies)
      hasFrontImage: true,
    }
  }

  // Single image — treat as back label (legacy / barcode flow)
  const backData = await extractBackData(backBase64, backMimeType)
  return {
    ...backData,
    claims:         backData.claims         ?? [],
    certifications: backData.certifications ?? [],
    hasFrontImage:  false,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ANALYSIS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Full AI health analysis of merged label data.
 * Now also includes Label Lies detection inline when claims are present —
 * no separate API call needed.
 */
export async function analyzeLabelData(labelData, userProfile = {}) {
  const profileContext  = buildProfileContext(userProfile)
  const hasClaimsToCheck = labelData.claims?.length > 0

  const labelLiesSection = hasClaimsToCheck ? `
Also perform a Label Lies check — compare the marketing claims from the front of pack
against the actual nutrition data and ingredients. Include this in your response:
"labelLies": {
  "overallVerdict": "honest" | "misleading" | "deceptive",
  "trustScore": number (0-100),
  "summary": "2-3 sentence verdict on the marketing honesty",
  "claims": [
    {
      "claim": "exact claim text",
      "verdict": "true" | "misleading" | "false" | "unverifiable",
      "explanation": "one plain-English sentence",
      "severity": "low" | "medium" | "high"
    }
  ],
  "redHerringTactics": ["tactic 1"],
  "missingInfo": ["thing they don't tell you"]
}` : `"labelLies": null`

  const prompt = `You are a nutrition and food safety expert. Analyze this food product and return a complete health assessment.

Product data:
${JSON.stringify(labelData, null, 2)}

${profileContext}

Return ONLY valid JSON with this exact structure:
{
  "overallScore": number (0-100, higher is healthier),
  "grade": "A" | "B" | "C" | "D" | "E",
  "summary": "2-3 sentence plain English verdict mentioning the product name and brand if known",
  "positives": ["good thing 1", "good thing 2"],
  "concerns": ["concern 1", "concern 2"],
  "ingredientAnalysis": [
    {
      "name": "ingredient name",
      "role": "what it does in the food",
      "safetyLevel": "safe" | "caution" | "avoid",
      "explanation": "plain english explanation in 1 sentence"
    }
  ],
  "nutritionAssessment": {
    "sugar": "low" | "moderate" | "high",
    "salt": "low" | "moderate" | "high",
    "fat": "low" | "moderate" | "high",
    "saturatedFat": "low" | "moderate" | "high",
    "fiber": "low" | "moderate" | "high",
    "protein": "low" | "moderate" | "high"
  },
  "processingLevel": 1 | 2 | 3 | 4,
  "processingLabel": "Unprocessed" | "Minimally processed" | "Processed" | "Ultra-processed",
  "personalizedNotes": "specific notes for user health profile or null",
  "redFlags": ["most serious concern"],
  ${labelLiesSection}
}

Scoring guide:
- 80-100 (A): Whole food, clean ingredients, good nutrition
- 60-79 (B): Mostly good, minor concerns
- 40-59 (C): Mixed
- 20-39 (D): Several concerns
- 0-19  (E): Ultra-processed, multiple red flags

Label Lies rules (only when claims present):
- "Low fat" is misleading if sugar > 12g per 100g
- "No added sugar" is misleading if total sugar > 8g per 100g from natural sources
- "High protein" needs > 20g per 100g
- "High fibre" needs > 6g per 100g
- "Natural" or "Natural flavours" = unverifiable, always flag
- "Multigrain" ≠ whole grain — flag if used to imply health
- "No preservatives" while containing other additives = deflection tactic`

  const result = await model.generateContent(prompt)
  const text   = result.response.text().trim()
  const clean  = text.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(clean)
  } catch {
    throw new Error('Could not parse analysis. Please try again.')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

function buildProfileContext(profile) {
  if (!profile || Object.keys(profile).length === 0) return ''
  const conditions = []
  if (profile.diabetic)          conditions.push('diabetic (weight sugar heavily)')
  if (profile.hypertensive)      conditions.push('hypertensive (weight salt/sodium heavily)')
  if (profile.celiac)            conditions.push('celiac disease (flag any gluten)')
  if (profile.lactoseIntolerant) conditions.push('lactose intolerant (flag dairy)')
  if (profile.vegan)             conditions.push('vegan (flag animal products)')
  if (profile.pregnant)          conditions.push('pregnant (flag alcohol, high mercury, unpasteurised)')
  if (conditions.length === 0) return ''
  return `User health profile: ${conditions.join(', ')}. Adjust scoring and personalizedNotes accordingly.`
}