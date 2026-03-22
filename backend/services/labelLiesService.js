import { GoogleGenerativeAI } from '@google/generative-ai'
import dotenv from 'dotenv'
dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

/**
 * Detects misleading marketing claims on a food label.
 * Cross-references claims against actual nutrition data and ingredients.
 */
export async function detectLabelLies(labelData) {
  const prompt = `You are a food marketing expert and consumer advocate. Analyze this food product's marketing claims against its actual nutritional data and ingredients list. Detect any misleading, exaggerated, or technically-true-but-deceptive claims.

Product data:
${JSON.stringify(labelData, null, 2)}

Return ONLY valid JSON, no markdown, no explanation:
{
  "overallVerdict": "honest" | "misleading" | "deceptive",
  "trustScore": number (0-100, higher = more trustworthy),
  "claims": [
    {
      "claim": "exact claim text from label",
      "verdict": "true" | "misleading" | "false" | "unverifiable",
      "explanation": "plain English explanation of why this claim is or isn't accurate",
      "severity": "low" | "medium" | "high"
    }
  ],
  "missingInfo": ["important thing not mentioned on label 1", "thing 2"],
  "redHerringTactics": ["marketing tactic used 1"],
  "summary": "2-3 sentence overall verdict on how honest this product's marketing is"
}

Rules for analysis:
- "Low fat" is misleading if sugar is high (fat replaced with sugar)
- "No added sugar" is misleading if total sugar per 100g is still high from natural sources  
- "Natural" or "Natural flavours" is unverifiable — flag it
- "High protein" needs >20g per 100g to be legitimate
- "High fibre" needs >6g per 100g to be legitimate
- "Light" or "Lite" needs to be 30% less than the standard version — usually unverifiable
- "Multigrain" does NOT mean whole grain — flag if used misleadingly
- "No preservatives" while containing other additives is a deflection tactic
- "Organic" without certification context is unverifiable
- Claims about what the product lacks (no X) while having other bad ingredients = deflection
- If claims array is empty because no claims were found, return an empty array and set verdict to "honest"
- trustScore: 80-100 = honest, 50-79 = some concerns, 20-49 = misleading, 0-19 = deceptive`

  const result = await model.generateContent(prompt)
  const text   = result.response.text().trim()
  const clean  = text.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(clean)
  } catch {
    throw new Error('Could not parse label lies analysis.')
  }
}