import { GoogleGenerativeAI } from '@google/generative-ai'
import dotenv from 'dotenv'
dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

/**
 * Compares two analysed products head-to-head.
 * Takes both labelData + analysis objects and returns a comparison report.
 */
export async function compareProducts(productA, productB) {
  const prompt = `You are a nutrition expert comparing two food products head-to-head. Give a detailed, honest comparison.

Product A: ${productA.labelData?.productName ?? 'Product A'}
${JSON.stringify(productA, null, 2)}

Product B: ${productB.labelData?.productName ?? 'Product B'}
${JSON.stringify(productB, null, 2)}

Return ONLY valid JSON, no markdown:
{
  "winner": "A" | "B" | "tie",
  "winnerReason": "one sentence explaining the overall winner",
  "summary": "2-3 sentence overall comparison",
  "categories": [
    {
      "name": "Overall Health Score",
      "winner": "A" | "B" | "tie",
      "valueA": "string value e.g. 72/100",
      "valueB": "string value",
      "explanation": "one sentence"
    },
    {
      "name": "Sugar Content",
      "winner": "A" | "B" | "tie",
      "valueA": "Xg per 100g",
      "valueB": "Xg per 100g",
      "explanation": "one sentence"
    },
    {
      "name": "Ingredient Quality",
      "winner": "A" | "B" | "tie",
      "valueA": "short description",
      "valueB": "short description",
      "explanation": "one sentence"
    },
    {
      "name": "Processing Level",
      "winner": "A" | "B" | "tie",
      "valueA": "e.g. Minimally processed",
      "valueB": "e.g. Ultra-processed",
      "explanation": "one sentence"
    },
    {
      "name": "Harmful Additives",
      "winner": "A" | "B" | "tie",
      "valueA": "e.g. None found",
      "valueB": "e.g. 2 found",
      "explanation": "one sentence"
    },
    {
      "name": "Protein",
      "winner": "A" | "B" | "tie",
      "valueA": "Xg per 100g",
      "valueB": "Xg per 100g",
      "explanation": "one sentence"
    },
    {
      "name": "Salt Content",
      "winner": "A" | "B" | "tie",
      "valueA": "Xg per 100g",
      "valueB": "Xg per 100g",
      "explanation": "one sentence"
    }
  ],
  "productAStrengths": ["strength 1", "strength 2"],
  "productBStrengths": ["strength 1", "strength 2"],
  "recommendation": "plain English recommendation on which to buy and why"
}`

  const result = await model.generateContent(prompt)
  const text   = result.response.text().trim()
  const clean  = text.replace(/```json|```/g, '').trim()

  try {
    return JSON.parse(clean)
  } catch {
    throw new Error('Could not parse comparison analysis.')
  }
}