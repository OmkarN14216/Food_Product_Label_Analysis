import { extractLabelData, analyzeLabelData } from '../services/geminiService.js'
import { lookupByBarcode } from '../services/lookupService.js'
import { preprocessImage } from '../utils/imagePreprocess.js'
import { computeLocalScore } from '../utils/scoring.js'

function sseError(res, message) {
  res.write(`event: error\ndata: ${JSON.stringify({ message })}\n\n`)
  res.end()
}

/**
 * POST /api/analyze/image
 * Form fields:
 *   label       (file, required) — back/side of pack with ingredients + nutrition
 *   labelFront  (file, optional) — front of pack with brand name + claims
 *   profile     (text, optional) — JSON health profile
 */
export async function analyzeLabel(req, res, next) {
  if (!req.files?.label?.[0] && !req.file) {
    return res.status(400).json({ error: 'No label image provided.' })
  }

  const backFile  = req.files?.label?.[0]  ?? req.file
  const frontFile = req.files?.labelFront?.[0] ?? null
  const userProfile = req.body.profile ? JSON.parse(req.body.profile) : {}

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const send = (event, data) =>
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)

  try {
    // Step 1: Preprocess images
    send('progress', { step: 'preprocessing', message: 'Preparing image(s)...' })

    const [back, front] = await Promise.all([
      preprocessImage(backFile.buffer, backFile.mimetype),
      frontFile ? preprocessImage(frontFile.buffer, frontFile.mimetype) : Promise.resolve(null),
    ])

    // Step 2: Extract label data
    // Tell the user what we're doing based on how many images they gave us
    send('progress', {
      step: 'ocr',
      message: frontFile
        ? 'Reading front and back of pack...'
        : 'Reading label...',
    })

    const labelData = await extractLabelData(
      back.base64,  back.mimeType,
      front?.base64 ?? null, front?.mimeType ?? null,
    )

    send('labelData', labelData)

    // Step 3: Fast local pre-score
    const localScore = computeLocalScore(labelData)
    send('preScore', localScore)

    // Step 4: Full AI analysis (includes Label Lies if front image was provided)
    send('progress', {
      step: 'analyzing',
      message: labelData.hasFrontImage
        ? 'Analysing ingredients and checking label claims...'
        : 'Analysing ingredients...',
    })

    const analysis = await analyzeLabelData(labelData, userProfile)

    send('progress', { step: 'done', message: 'Analysis complete.' })
    send('analysis', analysis)
    res.write('event: complete\ndata: {}\n\n')
    res.end()
  } catch (err) {
    console.error('[analyzeLabel error]', err.message)
    sseError(res, err.message || 'Something went wrong during analysis.')
  }
}

/**
 * POST /api/analyze/barcode
 * Body: { barcode, profile }
 * Note: barcode flow has no front image — Label Lies unavailable.
 */
export async function analyzeBarcode(req, res, next) {
  const { barcode, profile } = req.body

  if (!barcode) {
    return res.status(400).json({ error: 'No barcode provided.' })
  }

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const send = (event, data) =>
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)

  try {
    send('progress', { step: 'lookup', message: 'Looking up barcode...' })

    const labelData = await lookupByBarcode(barcode)

    if (!labelData) {
      return sseError(res, 'Product not found. Try uploading a photo of the label instead.')
    }

    send('labelData', labelData)
    send('progress', { step: 'analyzing', message: 'Analysing ingredients...' })

    const analysis = await analyzeLabelData(labelData, profile || {})

    send('analysis', analysis)
    res.write('event: complete\ndata: {}\n\n')
    res.end()
  } catch (err) {
    console.error('[analyzeBarcode error]', err.message)
    sseError(res, err.message || 'Something went wrong during analysis.')
  }
}