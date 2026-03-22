import { GoogleGenerativeAI } from '@google/generative-ai'
import dotenv from 'dotenv'
dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

/**
 * POST /api/chat
 * Body: { message, history, labelData, analysis }
 *
 * Streams back the AI response token by token via SSE.
 * The full product context (labelData + analysis) is injected into
 * the system prompt so Gemini knows exactly what product we're talking about.
 */
export async function chatWithContext(req, res, next) {
  const { message, history = [], labelData, analysis } = req.body

  if (!message?.trim()) {
    return res.status(400).json({ error: 'No message provided.' })
  }

  // Build a rich system prompt with full product context
  const systemPrompt = buildSystemPrompt(labelData, analysis)

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const send = (event, data) =>
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    })

    // Convert our history format to Gemini's format
    // history items: { role: 'user' | 'assistant', content: string }
    const geminiHistory = history.map(msg => ({
      role:  msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }))

    const chat = model.startChat({ history: geminiHistory })

    // Stream the response
    const result = await chat.sendMessageStream(message)

    let fullText = ''
    for await (const chunk of result.stream) {
      const text = chunk.text()
      if (text) {
        fullText += text
        send('chunk', { text })
      }
    }

    send('done', { fullText })
    res.write('event: complete\ndata: {}\n\n')
    res.end()
  } catch (err) {
    console.error('[chat error]', err.message)
    res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`)
    res.end()
  }
}

function buildSystemPrompt(labelData, analysis) {
  const productName = labelData?.productName ?? 'Unknown product'
  const brand       = labelData?.brand ?? 'Unknown brand'
  const grade       = analysis?.grade ?? 'N/A'
  const score       = analysis?.overallScore ?? 'N/A'
  const summary     = analysis?.summary ?? ''

  const ingredients = labelData?.ingredients?.join(', ') ?? 'Not available'
  const allergens   = labelData?.allergens?.join(', ') || 'None detected'
  const redFlags    = analysis?.redFlags?.join(', ') || 'None'
  const positives   = analysis?.positives?.join('; ') || 'None'
  const concerns    = analysis?.concerns?.join('; ') || 'None'
  const processing  = analysis?.processingLabel ?? 'Unknown'

  const nutrition = labelData?.nutritionPer100g
    ? Object.entries(labelData.nutritionPer100g)
        .filter(([, v]) => v != null)
        .map(([k, v]) => `${k}: ${v}g`)
        .join(', ')
    : 'Not available'

  const ingredientDetails = analysis?.ingredientAnalysis
    ?.map(i => `- ${i.name} (${i.safetyLevel}): ${i.explanation}`)
    .join('\n') ?? 'Not available'

  return `You are LabelWise AI, a friendly and knowledgeable food safety and nutrition expert.

The user has just scanned a food product and you have full access to its analysis. Answer all questions based on this specific product context. Be conversational, clear, and helpful. Use plain English — avoid jargon. If asked something outside food/nutrition, gently redirect back to the product.

═══════════════════════════════
PRODUCT ANALYSIS CONTEXT
═══════════════════════════════
Product:     ${productName}
Brand:       ${brand}
Health Grade: ${grade} (${score}/100)
Processing:  ${processing}

Summary: ${summary}

Nutrition per 100g: ${nutrition}

Ingredients: ${ingredients}

Allergens: ${allergens}

Red Flags: ${redFlags}

Positives: ${positives}

Concerns: ${concerns}

Detailed ingredient breakdown:
${ingredientDetails}
═══════════════════════════════

Keep responses concise (2-4 sentences) unless the user asks for more detail.
Always be honest about health risks but not alarmist.
If the user asks "is this safe for me" and no personal health profile was set, ask them about their health conditions first.`
}