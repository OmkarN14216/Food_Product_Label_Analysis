import { lookupByBarcode } from '../services/lookupService.js'
import { validateBarcode, barcodeFormat } from '../utils/barcode.js'

export async function lookupBarcode(req, res, next) {
  try {
    const { code } = req.params

    const validation = validateBarcode(code)
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason })
    }

    const data = await lookupByBarcode(validation.code)
    if (!data) {
      return res.status(404).json({
        error: 'Product not found in database.',
        barcode: validation.code,
        format: barcodeFormat(validation.code),
        suggestion: 'Try uploading a photo of the label instead.',
      })
    }

    res.json({ ...data, format: barcodeFormat(validation.code) })
  } catch (err) {
    next(err)
  }
}