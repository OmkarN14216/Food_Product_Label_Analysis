import { extractLabelData, analyzeLabelData } from '../services/geminiService.js'
import { lookupByBarcode } from '../services/lookupService.js'
import { preprocessImage } from '../utils/imagePreprocess.js'
import { compareProducts } from '../services/compareService.js'

export async function compareTwoProducts(req, res) {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const send = (event, data) =>
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)

  try {
    const profile  = req.body.profile ? JSON.parse(req.body.profile) : {}
    const barcodeA = req.body.barcodeA
    const barcodeB = req.body.barcodeB
    const fileA    = req.files?.labelA?.[0]
    const fileB    = req.files?.labelB?.[0]

    // Product A — may already be pre-analysed (navigated from Results page)
    let productA
    if (req.body.productAJson) {
      // Already analysed — skip re-processing
      productA = JSON.parse(req.body.productAJson)
      send('progress', { step: 'A', message: 'Product A loaded from previous scan...' })
      send('productA', productA)
    } else {
      send('progress', { step: 'A', message: 'Analysing product A...' })
      productA = await analyseOne(fileA, barcodeA, profile)
      send('productA', productA)
    }

    // Product B — always needs analysing
    send('progress', { step: 'B', message: 'Analysing product B...' })
    const productB = await analyseOne(fileB, barcodeB, profile)
    send('productB', productB)

    // Head-to-head comparison
    send('progress', { step: 'comparing', message: 'Comparing products head-to-head...' })
    const comparison = await compareProducts(productA, productB)
    send('comparison', comparison)

    res.write('event: complete\ndata: {}\n\n')
    res.end()
  } catch (err) {
    console.error('[compare error]', err.message)
    res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`)
    res.end()
  }
}

async function analyseOne(file, barcode, profile) {
  let labelData

  if (file) {
    const { base64, mimeType } = await preprocessImage(file.buffer, file.mimetype)
    labelData = await extractLabelData(base64, mimeType)
  } else if (barcode) {
    labelData = await lookupByBarcode(barcode)
    if (!labelData) throw new Error(`Product not found for barcode: ${barcode}`)
  } else {
    throw new Error('Each product needs either an image upload or a barcode.')
  }

  const analysis = await analyzeLabelData(labelData, profile)
  return { labelData, analysis }
}